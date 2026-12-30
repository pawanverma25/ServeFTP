package engine

import (
	"encoding/json"
	"fmt"
	"net"
	"strings"

	"golang.org/x/crypto/ssh"
)

// config field names correspond to the settings JSON passed by Android.
type config struct {
	PublicKey, Host, User, Password, Key, Access, Mode string
	Ftp, Ssh, Min, Max, Limit, Idle, Rate              int
	authorizedKey                                      ssh.PublicKey
}

func parseConfig(raw string) (config, error) {
	var c config
	if err := json.Unmarshal([]byte(raw), &c); err != nil {
		return c, err
	}
	if c.Mode != "Both" && c.Mode != "FTPS" && c.Mode != "SFTP" {
		return c, fmt.Errorf("invalid protocol")
	}
	if c.Access != "Read only" && c.Access != "Upload" && c.Access != "Full" {
		return c, fmt.Errorf("invalid folder access")
	}
	for _, port := range []int{c.Ftp, c.Ssh} {
		if port < 1024 || port > 65535 || c.Ftp == c.Ssh || (port >= c.Min && port <= c.Max) {
			return c, fmt.Errorf("invalid or conflicting port")
		}
	}
	ip := net.ParseIP(c.Host)
	if ip.To4() == nil || ip.IsUnspecified() || c.Limit < 1 || c.Idle < 1 ||
		len(c.Password) < 12 || c.User == "" || c.Min < 1024 || c.Max < c.Min || c.Max > 65535 {
		return c, fmt.Errorf("Invalid settings")
	}
	if c.PublicKey != "" {
		// ParseAuthorizedKey skips malformed lines and accepts options. The
		// app can enforce only a single public key, never an authorized_keys file.
		line := strings.TrimSpace(c.PublicKey)
		key, _, options, rest, err := ssh.ParseAuthorizedKey([]byte(line))
		if err != nil || strings.ContainsAny(line, "\r\n") || len(options) != 0 || len(rest) != 0 || strings.Fields(line)[0] != key.Type() {
			return c, fmt.Errorf("expected a single OpenSSH public key without options")
		}
		c.authorizedKey = key
	}
	return c, nil
}
