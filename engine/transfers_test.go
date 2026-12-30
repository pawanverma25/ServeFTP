package engine

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/tls"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/textproto"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/pkg/sftp"
	"golang.org/x/crypto/ssh"
)

func TestSecureTransfers(t *testing.T) {
	seed := make([]byte, 64)
	rand.Read(seed)
	dir := tempFolder{t.TempDir()}
	content := make([]byte, 100000)
	rand.Read(content)
	if err := os.WriteFile(filepath.Join(dir.root, "sample"), content, 0600); err != nil {
		t.Fatal(err)
	}
	c := config{Mode: "Both", User: "tester", Password: "strong-test-credential", Key: base64.StdEncoding.EncodeToString(seed), Host: "127.0.0.1", Ftp: port(t), Ssh: port(t), Min: 21000, Max: 21100, Limit: 5, Idle: 20, Access: "Upload"}
	raw, _ := json.Marshal(c)
	s, e := Start(string(raw), dir)
	if e != nil {
		t.Fatal(e)
	}
	defer s.Stop()
	check := func(e error) {
		t.Helper()
		if e != nil {
			t.Fatal(e)
		}
	}
	addr := func(port int) string { return fmt.Sprintf("127.0.0.1:%d", port) }
	conn, e := ssh.Dial("tcp", addr(c.Ssh), &ssh.ClientConfig{User: c.User, Auth: []ssh.AuthMethod{ssh.Password(c.Password)}, HostKeyCallback: func(host string, remote net.Addr, key ssh.PublicKey) error {
		if ssh.FingerprintSHA256(key) != s.SSH {
			return fmt.Errorf("identity mismatch")
		}
		return nil
	}})
	check(e)
	defer conn.Close()
	client, e := sftp.NewClient(conn)
	check(e)
	defer client.Close()
	f, e := client.Open("/sample")
	check(e)
	b, e := io.ReadAll(f)
	check(e)
	check(f.Close())
	if sha256.Sum256(b) != sha256.Sum256(content) {
		t.Fatal("SFTP content")
	}
	w, e := client.Create("/upload")
	check(e)
	_, e = w.Write(content)
	check(e)
	check(w.Close())
	b, e = os.ReadFile(filepath.Join(dir.root, "upload"))
	check(e)
	if sha256.Sum256(b) != sha256.Sum256(content) {
		t.Fatal("upload content")
	}
	if _, e = client.Create("/sample"); e == nil {
		t.Fatal("overwrite allowed")
	}
	if client.Remove("/sample") == nil {
		t.Fatal("delete allowed")
	}
	plain, e := net.Dial("tcp", addr(c.Ftp))
	check(e)
	defer plain.Close()
	plain.SetDeadline(time.Now().Add(time.Second * 10))
	control := textproto.NewConn(plain)
	read := func(code int) string { t.Helper(); _, msg, e := control.ReadResponse(code); check(e); return msg }
	cmd := func(q string, code int) string { t.Helper(); check(control.PrintfLine("%s", q)); return read(code) }
	read(220)
	cmd("AUTH TLS", 234)
	tlsCfg := &tls.Config{ServerName: "localhost", InsecureSkipVerify: true, VerifyConnection: func(cs tls.ConnectionState) error {
		if fmt.Sprintf("%X", sha256.Sum256(cs.PeerCertificates[0].Raw)) != s.Fingerprint {
			return fmt.Errorf("certificate mismatch")
		}
		return nil
	}, ClientSessionCache: tls.NewLRUClientSessionCache(5)}
	secure := tls.Client(plain, tlsCfg)
	check(secure.Handshake())
	control = textproto.NewConn(secure)
	cmd("USER "+c.User, 331)
	cmd("PASS "+c.Password, 230)
	cmd("PBSZ 0", 200)
	cmd("PROT P", 200)
	cmd("TYPE I", 200)
	msg := cmd("EPSV", 229)
	fields := strings.Split(msg, "|")
	if len(fields) < 4 {
		t.Fatal(msg)
	}
	data, e := net.Dial("tcp4", "127.0.0.1:"+fields[3])
	check(e)
	defer data.Close()
	data.SetDeadline(time.Now().Add(10 * time.Second))
	cmd("RETR sample", 150)
	b, e = io.ReadAll(tls.Client(data, tlsCfg))
	check(e)
	read(226)
	if sha256.Sum256(content) != sha256.Sum256(b) {
		t.Fatal("FTPS content")
	}
}
