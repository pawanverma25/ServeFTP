package engine

import (
	"encoding/json"
	"net"
	"os"
	"path/filepath"
	"runtime"
	"testing"
)

type tempFolder struct{ root string }

func (t tempFolder) Query(p string) (string, error) {
	files, err := os.ReadDir(t.root)
	if err != nil {
		return "", err
	}
	var rows []meta
	for _, f := range files {
		info, _ := f.Info()
		rows = append(rows, meta{Label: f.Name(), Bytes: info.Size()})
	}
	b, _ := json.Marshal(rows)
	return string(b), nil
}

func (t tempFolder) Open(p string, mode int) (int64, error) {
	flags := os.O_RDONLY
	if mode == 3 {
		flags = os.O_CREATE | os.O_EXCL | os.O_RDWR
	}
	file, e := os.OpenFile(filepath.Join(t.root, filepath.Base(p)), flags, 0600)
	if e != nil {
		return -1, e
	}
	fd := file.Fd()
	testFiles = append(testFiles, file)
	runtime.KeepAlive(file)
	return int64(fd), nil
}

var testFiles []*os.File

func (t tempFolder) Change(a, b, c string) error { return os.ErrPermission }

func (t tempFolder) Log(a, b, c string) {}

func port(t *testing.T) int {
	l, e := net.Listen("tcp4", "127.0.0.1:0")
	if e != nil {
		t.Fatal(e)
	}
	defer l.Close()
	return l.Addr().(*net.TCPAddr).Port
}
