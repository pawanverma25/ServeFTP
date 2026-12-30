package engine

import (
	"crypto/subtle"
	"fmt"
	"io"
	"net"
	"os"
	"time"

	"github.com/pkg/sftp"
	"golang.org/x/crypto/ssh"
)

func (s *Server) listenSSH(signer ssh.Signer) (*ssh.ServerConfig, error) {
	c := s.c
	cfg := &ssh.ServerConfig{MaxAuthTries: 4, PasswordCallback: func(m ssh.ConnMetadata, p []byte) (*ssh.Permissions, error) {
		return nil, s.auth(m.RemoteAddr(), m.User(), string(p))
	}}
	if pk := c.authorizedKey; pk != nil {
		cfg.PublicKeyCallback = func(m ssh.ConnMetadata, k ssh.PublicKey) (*ssh.Permissions, error) {
			if m.User() == c.User && subtle.ConstantTimeCompare(pk.Marshal(), k.Marshal()) == 1 {
				return nil, nil
			}
			return nil, fmt.Errorf("Denied")
		}
	}
	cfg.AddHostKey(signer)
	var e error
	s.listener, e = net.Listen("tcp4", fmt.Sprintf("%s:%d", c.Host, c.Ssh))
	if e != nil {
		return nil, e
	}

	return cfg, nil
}

type idleConn struct {
	net.Conn
	timeout time.Duration
}

func (c idleConn) Read(p []byte) (int, error) {
	c.SetDeadline(time.Now().Add(c.timeout))
	return c.Conn.Read(p)
}

func (s *Server) accept(cfg *ssh.ServerConfig) {
	for {
		c, e := s.listener.Accept()
		if e != nil {
			return
		}
		id := s.add("SFTP", c.RemoteAddr(), c)
		if id == "" {
			c.Close()
			continue
		}
		go func() {
			defer s.remove(id)
			defer c.Close()
			sc, chans, requests, e := ssh.NewServerConn(idleConn{c, time.Duration(s.c.Idle) * time.Second}, cfg)
			if e != nil {
				return
			}
			defer sc.Close()
			go ssh.DiscardRequests(requests)
			for ch := range chans {
				if ch.ChannelType() != "session" {
					ch.Reject(ssh.Prohibited, "SFTP only")
					continue
				}
				stream, rs, e := ch.Accept()
				if e != nil {
					return
				}
				defer stream.Close()
				for r := range rs {
					var sub struct{ Name string }
					ok := r.Type == "subsystem" && ssh.Unmarshal(r.Payload, &sub) == nil && sub.Name == "sftp"
					r.Reply(ok, nil)
					if ok {
						go ssh.DiscardRequests(rs)
						f := &fs{s}
						srv := sftp.NewRequestServer(stream, sftp.Handlers{FileGet: f, FilePut: f, FileCmd: f, FileList: f})
						defer srv.Close()
						srv.Serve()
						return
					}
				}
			}
		}()
	}
}

func (f *fs) Fileread(r *sftp.Request) (io.ReaderAt, error) { return f.Open(r.Filepath) }

func (f *fs) Filewrite(r *sftp.Request) (io.WriterAt, error) {
	flags := os.O_WRONLY
	p := r.Pflags()
	if p.Creat {
		flags |= os.O_CREATE
	}
	if p.Trunc {
		flags |= os.O_TRUNC
	}
	if p.Excl {
		flags |= os.O_EXCL
	}
	return f.OpenFile(r.Filepath, flags, 0)
}

func (f *fs) Filecmd(r *sftp.Request) error {
	switch r.Method {
	case "Rename":
		return f.Rename(r.Filepath, r.Target)
	case "Remove", "Rmdir":
		return f.Remove(r.Filepath)
	case "Mkdir":
		return f.Mkdir(r.Filepath, 0)
	}
	return os.ErrPermission
}

func (f *fs) Filelist(r *sftp.Request) (sftp.ListerAt, error) {
	if r.Method == "List" {
		return f.entries(r.Filepath)
	}
	m, e := f.Stat(r.Filepath)
	if e != nil {
		return nil, e
	}
	return list{m}, nil
}
