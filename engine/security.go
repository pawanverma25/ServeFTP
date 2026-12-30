package engine

import (
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/base64"
	"fmt"
	"math/big"
	"net"
	"time"

	"golang.org/x/crypto/ssh"
)

type failure struct {
	count int
	until time.Time
}

func (s *Server) configureIdentity() (ssh.Signer, error) {
	seed, e := base64.StdEncoding.DecodeString(s.c.Key)
	if e != nil || len(seed) != 64 {
		return nil, fmt.Errorf("Invalid identity")
	}
	key := ed25519.NewKeyFromSeed(seed[:32])
	cert := &x509.Certificate{
		SerialNumber: big.NewInt(1), Subject: pkix.Name{CommonName: "ServeFTP"},
		NotBefore:   time.Date(2025, 1, 1, 0, 0, 0, 0, time.UTC),
		NotAfter:    time.Date(2036, 1, 1, 0, 0, 0, 0, time.UTC),
		KeyUsage:    x509.KeyUsageDigitalSignature,
		ExtKeyUsage: []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth},
	}
	der, e := x509.CreateCertificate(rand.Reader, cert, cert, key.Public(), key)
	if e != nil {
		return nil, e
	}
	s.Fingerprint = fmt.Sprintf("%X", sha256.Sum256(der))
	s.tls = &tls.Config{MinVersion: tls.VersionTLS12, Certificates: []tls.Certificate{{Certificate: [][]byte{der}, PrivateKey: key}}}
	signer, e := ssh.NewSignerFromKey(ed25519.NewKeyFromSeed(seed[32:]))
	if e != nil {
		return nil, e
	}
	s.SSH = ssh.FingerprintSHA256(signer.PublicKey())
	return signer, nil
}

func (s *Server) auth(addr net.Addr, u, p string) error {
	ip, _, _ := net.SplitHostPort(addr.String())
	s.Lock()
	defer s.Unlock()
	f := s.failures[ip]
	now := time.Now()
	if f.count >= 5 && now.Before(f.until) {
		return fmt.Errorf("Try later")
	}
	if u == s.c.User && subtle.ConstantTimeCompare([]byte(p), []byte(s.c.Password)) == 1 {
		delete(s.failures, ip)
		s.bridge.Log("INFO", "Auth", "Signed in")
		return nil
	}
	if now.After(f.until) {
		f.count = 0
	}
	f.count++
	f.until = now.Add(time.Minute)
	s.failures[ip] = f
	s.bridge.Log("WARN", "Auth", "Login rejected")
	return fmt.Errorf("Denied")
}
