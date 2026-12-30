package engine

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/json"
	"strings"
	"testing"

	"golang.org/x/crypto/ssh"
)

const androidSettings = `{"mode":"Both","host":"127.0.0.1","user":"serveftp","password":"test-only-password","ftp":2121,"ssh":2222,"min":50000,"max":50020,"idle":300,"limit":5,"access":"Read only","theme":"Dark"}`

func TestAndroidSettings(t *testing.T) {
	c, err := parseConfig(androidSettings)
	if err != nil {
		t.Fatal(err)
	}
	if c.Ftp != 2121 || c.Ssh != 2222 || c.Access != "Read only" {
		t.Fatal("Android settings must be decoded without changing field names")
	}
}

func TestRejectInvalidConfig(t *testing.T) {
	for _, raw := range []string{"invalid", "{}"} {
		if _, err := parseConfig(raw); err == nil {
			t.Fatal("invalid JSON settings accepted")
		}
	}
	for field, values := range map[string][]any{
		"host":   {"0.0.0.0", "not-an-ip"},
		"mode":   {"", "Unknown", "ftp"},
		"access": {"", "Unknown"},
		"ftp":    {0, 1023, 65536, 2222, 50000},
		"ssh":    {-1, 1023, 65536, 2121, 50020},
		"min":    {1023, 50021},
		"max":    {49999, 65536},
	} {
		for _, value := range values {
			var settings map[string]any
			if err := json.Unmarshal([]byte(androidSettings), &settings); err != nil {
				t.Fatal(err)
			}
			settings[field] = value
			raw, _ := json.Marshal(settings)
			if _, err := parseConfig(string(raw)); err == nil {
				t.Errorf("accepted invalid %s: %v", field, value)
			}
		}
	}
}

func TestSinglePublicKey(t *testing.T) {
	pub, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	key, err := ssh.NewPublicKey(pub)
	if err != nil {
		t.Fatal(err)
	}
	line := strings.TrimSpace(string(ssh.MarshalAuthorizedKey(key)))
	parse := func(input string) (config, error) {
		c, err := parseConfig(androidSettings)
		if err != nil {
			t.Fatal(err)
		}
		c.PublicKey = input
		raw, _ := json.Marshal(c)
		return parseConfig(string(raw))
	}
	c, err := parse(line + " user@desktop\n")
	if err != nil || c.authorizedKey == nil || string(c.authorizedKey.Marshal()) != string(key.Marshal()) {
		t.Fatalf("public key did not round-trip: %v", err)
	}
	for _, invalid := range []string{" ", "example", "restrict " + line, "command=\"date\" " + line, "garbage\n" + line, line + "\n" + line, line + "\nmalformed", "ssh-rsa " + strings.Fields(line)[1]} {
		if _, err := parse(invalid); err == nil {
			t.Error("invalid key entry accepted")
		}
	}
}
