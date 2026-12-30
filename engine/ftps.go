package engine

import (
	"crypto/tls"
	"fmt"
	"net"

	ftp "github.com/fclairamb/ftpserverlib"
)

func (s *Server) listenFTPS() error {
	s.ft = ftp.NewFtpServer(s)
	if err := s.ft.Listen(); err != nil {
		return err
	}
	go s.ft.Serve()
	return nil
}

func (s *Server) GetSettings() (*ftp.Settings, error) {
	c := s.c
	return &ftp.Settings{
		ListenAddr:               fmt.Sprintf("%s:%d", c.Host, c.Ftp),
		TLSRequired:              ftp.MandatoryEncryption,
		TLSSessionReuse:          ftp.TLSSessionReuseRequired,
		DisableActiveMode:        true,
		DisableSite:              true,
		IdleTimeout:              c.Idle,
		ConnectionTimeout:        20,
		PassiveTransferPortRange: &ftp.PortRange{Start: c.Min, End: c.Max},
	}, nil
}

func (s *Server) GetTLSConfig() (*tls.Config, error) { return s.tls, nil }

func (s *Server) ClientConnected(c ftp.ClientContext) (string, error) {
	id := s.add("FTPS", c.RemoteAddr(), c)
	if id == "" {
		return "", fmt.Errorf("Busy")
	}
	c.SetExtra(id)
	return "ServeFTP", nil
}

func (s *Server) ClientDisconnected(c ftp.ClientContext) {
	if id, ok := c.Extra().(string); ok {
		s.remove(id)
	}
}

func (s *Server) AuthUser(c ftp.ClientContext, u, p string) (ftp.ClientDriver, error) {
	if !c.HasTLSForControl() {
		return nil, fmt.Errorf("TLS required")
	}
	if e := s.auth(c.RemoteAddr(), u, p); e != nil {
		return nil, e
	}
	return &fs{s}, nil
}

// The library retains the original listener to enforce its accept deadline.
type localListener struct {
	net.Listener
	host string
}

func (l localListener) Accept() (net.Conn, error) {
	c, e := l.Listener.Accept()
	if e != nil {
		return nil, e
	}
	host, _, _ := net.SplitHostPort(c.LocalAddr().String())
	if host != l.host {
		c.Close()
		return nil, fmt.Errorf("Unexpected network")
	}
	return c, nil
}

func (s *Server) WrapPassiveListener(l net.Listener) (net.Listener, error) {
	return localListener{l, s.c.Host}, nil
}
