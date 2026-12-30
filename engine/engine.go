// Package engine exposes ServeFTP's Android bindings. Native clients own folder
// permissions and provide file descriptors for the selected document tree.
package engine

import "golang.org/x/crypto/ssh"

// Bridge is the gomobile contract implemented by the Android folder adapter.
// Open transfers ownership of a file descriptor to the engine.
type Bridge interface {
	Query(path string) (string, error)
	Open(path string, flags int) (int64, error)
	Change(action, from, to string) error
	Log(level, category, message string)
}

// Start binds all selected listeners before accepting connections.
func Start(raw string, b Bridge) (*Server, error) {
	c, err := parseConfig(raw)
	if err != nil {
		return nil, err
	}
	s := &Server{
		files: map[*handle]bool{}, c: c, bridge: b, clients: map[string]client{}, failures: map[string]failure{},
	}
	signer, err := s.configureIdentity()
	if err != nil {
		return nil, err
	}

	var cfg *ssh.ServerConfig
	if c.Mode != "FTPS" {
		cfg, err = s.listenSSH(signer)
		if err != nil {
			return nil, err
		}
	}
	if c.Mode != "SFTP" {
		if err = s.listenFTPS(); err != nil {
			if s.listener != nil {
				s.listener.Close()
			}
			return nil, err
		}
	}
	if cfg != nil {
		go s.accept(cfg)
	}
	return s, nil
}
