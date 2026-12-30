package engine

import (
	"net"
	"testing"
	"time"
)

func TestPerClientLoginThrottle(t *testing.T) {
	server := &Server{
		c:        config{User: "serveftp", Password: "test-only-password"},
		bridge:   tempFolder{t.TempDir()},
		failures: map[string]failure{},
	}
	addr := &net.TCPAddr{IP: net.IPv4(127, 0, 0, 1)}
	for i := 0; i < 5; i++ {
		if err := server.auth(addr, server.c.User, "wrong"); err == nil {
			t.Fatal("incorrect credential accepted")
		}
	}
	if server.auth(addr, server.c.User, server.c.Password) == nil {
		t.Fatal("expected failure during lockout")
	}
	other := &net.TCPAddr{IP: net.IPv4(127, 0, 0, 2)}
	if err := server.auth(other, server.c.User, server.c.Password); err != nil {
		t.Fatal("lockout affected another client")
	}
	server.failures[addr.IP.String()] = failure{count: 5, until: time.Now().Add(-time.Second)}
	if err := server.auth(addr, server.c.User, server.c.Password); err != nil || len(server.failures) != 0 {
		t.Fatal("expected login after expiry to reset failures")
	}
}
