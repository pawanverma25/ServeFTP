package engine

import (
	"crypto/tls"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"sync"
	"time"

	ftp "github.com/fclairamb/ftpserverlib"
)

type client struct {
	ID, Protocol, IP string
	conn             io.Closer
	started          time.Time
	ElapsedMS        int64
}

// Server owns both listeners, their shared session limit and live transfer state.
type Server struct {
	sync.Mutex
	c                config
	bridge           Bridge
	tls              *tls.Config
	ft               *ftp.FtpServer
	listener         net.Listener
	clients          map[string]client
	failures         map[string]failure
	seq              int
	closed           bool
	Fingerprint, SSH string
	Upload, Download int64
	files            map[*handle]bool
}

func (s *Server) add(protocol string, a net.Addr, c io.Closer) string {
	s.Lock()
	defer s.Unlock()
	if s.closed || len(s.clients) >= s.c.Limit {
		return ""
	}
	s.seq++
	id := fmt.Sprint(s.seq)
	ip, _, _ := net.SplitHostPort(a.String())
	s.clients[id] = client{id, protocol, ip, c, time.Now(), 0}
	s.bridge.Log("INFO", protocol, "Connected")
	return id
}

func (s *Server) remove(id string) {
	s.Lock()
	delete(s.clients, id)
	s.Unlock()
	s.bridge.Log("INFO", "Session", "Disconnected")
}

func (s *Server) Disconnect(id string) {
	s.Lock()
	c, ok := s.clients[id]
	s.Unlock()
	if ok {
		c.conn.Close()
	}
}

func (s *Server) Stop() {
	s.Lock()
	s.closed = true
	var list []io.Closer
	for _, c := range s.clients {
		list = append(list, c.conn)
	}
	s.Unlock()
	if s.listener != nil {
		s.listener.Close()
	}
	if s.ft != nil {
		s.ft.Stop()
	}
	for _, c := range list {
		c.Close()
	}
}

func (s *Server) Snapshot() string {
	s.Lock()
	defer s.Unlock()
	a := []client{}
	for _, c := range s.clients {
		c.ElapsedMS = time.Since(c.started).Milliseconds()
		a = append(a, c)
	}
	files := []map[string]any{}
	for h := range s.files {
		files = append(files, map[string]any{"elapsedMs": time.Since(h.start).Milliseconds(), "bytes": h.bytes, "size": h.m.Size(), "write": h.write, "name": h.m.Name()})
	}
	j, _ := json.Marshal(map[string]any{"clients": a, "up": s.Upload, "down": s.Download, "active": len(s.files), "files": files, "tls": s.Fingerprint, "ssh": s.SSH})
	return string(j)
}
