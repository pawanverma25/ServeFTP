package engine

import (
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net"
	"net/textproto"
	"testing"
	"time"
)

func TestStartupAndTransport(t *testing.T) {
	seed := make([]byte, 64)
	rand.Read(seed)
	cfg := config{Mode: "Both", User: "test", Password: "test-password-123", Key: base64.StdEncoding.EncodeToString(seed), Host: "127.0.0.1", Ftp: port(t), Ssh: port(t), Min: 21000, Max: 21100, Limit: 5, Idle: 10, Access: "Read only"}
	dir := tempFolder{t.TempDir()}
	raw, _ := json.Marshal(cfg)
	address := fmt.Sprintf("127.0.0.1:%d", cfg.Ftp)
	busy, err := net.Listen("tcp4", address)
	if err != nil {
		t.Fatal(err)
	}
	if server, e := Start(string(raw), dir); e == nil {
		server.Stop()
		t.Fatal("port collision accepted")
	}
	busy.Close()
	s, err := Start(string(raw), dir)
	if err != nil {
		t.Fatal(err)
	}
	defer s.Stop()
	conn, err := net.DialTimeout("tcp", address, time.Second)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	conn.SetDeadline(time.Now().Add(5 * time.Second))
	plain := textproto.NewConn(conn)
	if _, _, err = plain.ReadResponse(220); err != nil {
		t.Fatal(err)
	}
	if err = plain.PrintfLine("USER test"); err != nil {
		t.Fatal(err)
	}
	code, message, err := plain.ReadResponse(0)
	if err != nil || code != 421 || message != "TLS is required" {
		t.Fatalf("expected rejection before AUTH TLS, got %d %v", code, err)
	}
	s.Stop()
	second, err := Start(string(raw), dir)
	if err != nil {
		t.Fatal(err)
	}
	defer second.Stop()
	if second.SSH != s.SSH || second.Fingerprint != s.Fingerprint {
		t.Fatal("server identity changed")
	}
}

func TestSessionDuration(t *testing.T) {
	s := Server{clients: map[string]client{"1": {ID: "1", started: time.Now().Add(-time.Second)}}}
	var snapshot struct{ Clients []client }
	if json.Unmarshal([]byte(s.Snapshot()), &snapshot) != nil || len(snapshot.Clients) != 1 || snapshot.Clients[0].ElapsedMS < 1000 {
		t.Fatal("missing session duration")
	}
}
