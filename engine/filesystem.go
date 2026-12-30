package engine

import (
	"encoding/json"
	"io"
	"os"
	"path"
	"strings"
	"time"

	"github.com/spf13/afero"
)

type fs struct{ s *Server }
type meta struct {
	Label           string
	Dir             bool
	Bytes, Modified int64
}

func (m meta) Name() string { return m.Label }

func (m meta) IsDir() bool { return m.Dir }

func (m meta) Size() int64 { return m.Bytes }

func (m meta) Mode() os.FileMode {
	if m.Dir {
		return os.ModeDir | 0755
	}
	return 0644
}

func (m meta) ModTime() time.Time { return time.UnixMilli(m.Modified) }

func (m meta) Sys() any { return nil }

func valid(p string) bool {
	if strings.ContainsAny(p, "\\\x00\r\n") {
		return false
	}
	for _, part := range strings.Split(p, "/") {
		if part == ".." {
			return false
		}
	}
	return true
}

func (f *fs) entries(p string) (list, error) {
	if !valid(p) {
		return nil, os.ErrPermission
	}
	raw, e := f.s.bridge.Query(p)
	if e != nil {
		return nil, os.ErrNotExist
	}
	var entries []meta
	if json.Unmarshal([]byte(raw), &entries) != nil {
		return nil, os.ErrInvalid
	}
	out := list{}
	for _, m := range entries {
		out = append(out, m)
	}
	return out, nil
}

func (f *fs) Stat(p string) (os.FileInfo, error) {
	if !valid(p) {
		return nil, os.ErrPermission
	}
	p = path.Clean("/" + p)
	if p == "/" {
		return meta{Label: "/", Dir: true}, nil
	}
	l, e := f.entries(path.Dir(p))
	if e != nil {
		return nil, e
	}
	for _, m := range l {
		if m.Name() == path.Base(p) {
			return m, nil
		}
	}
	return nil, os.ErrNotExist
}

func (f *fs) Name() string { return "Shared" }

func (f *fs) Chmod(string, os.FileMode) error { return os.ErrPermission }

func (f *fs) Chown(string, int, int) error { return os.ErrPermission }

func (f *fs) Chtimes(string, time.Time, time.Time) error { return os.ErrPermission }

func (f *fs) Mkdir(p string, _ os.FileMode) error {
	if (f.s.c.Access != "Full" && f.s.c.Access != "Upload") || !valid(p) {
		return os.ErrPermission
	}
	return f.s.bridge.Change("mkdir", p, "")
}

func (f *fs) MkdirAll(p string, m os.FileMode) error { return f.Mkdir(p, m) }

func (f *fs) Remove(p string) error {
	if f.s.c.Access != "Full" || !valid(p) {
		return os.ErrPermission
	}
	return f.s.bridge.Change("delete", p, "")
}

func (f *fs) RemoveAll(string) error { return os.ErrPermission }

func (f *fs) Rename(p, q string) error {
	if f.s.c.Access != "Full" || !valid(p) || !valid(q) {
		return os.ErrPermission
	}
	return f.s.bridge.Change("rename", p, q)
}

func (f *fs) Open(p string) (afero.File, error) { return f.OpenFile(p, os.O_RDONLY, 0) }

func (f *fs) Create(p string) (afero.File, error) {
	return f.OpenFile(p, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, 0)
}

func (f *fs) OpenFile(p string, flag int, _ os.FileMode) (afero.File, error) {
	if !valid(p) {
		return nil, os.ErrPermission
	}
	m, e := f.Stat(p)
	write := flag&(os.O_WRONLY|os.O_RDWR|os.O_TRUNC|os.O_CREATE|os.O_APPEND) != 0
	mode := 0
	if write {
		if f.s.c.Access != "Full" && f.s.c.Access != "Upload" {
			return nil, os.ErrPermission
		}
		if e == nil && (flag&os.O_EXCL != 0 || f.s.c.Access != "Full") {
			return nil, os.ErrExist
		}
		if e != nil && flag&os.O_CREATE == 0 {
			return nil, e
		}
		mode = 1
		if flag&os.O_TRUNC != 0 {
			mode = 2
		}
		if e != nil {
			mode = 3
			m = meta{Label: path.Base(p)}
		}
	} else if e != nil {
		return nil, e
	}
	h := &handle{f: f, m: m, p: p, start: time.Now(), write: write}
	if m.IsDir() {
		if write {
			return nil, os.ErrPermission
		}
		h.items, e = f.entries(p)
		return h, e
	}
	fd, e := f.s.bridge.Open(p, mode)
	if e != nil || fd < 0 {
		return nil, os.ErrPermission
	}
	h.file = os.NewFile(uintptr(fd), "document")
	if flag&os.O_APPEND != 0 {
		h.file.Seek(0, io.SeekEnd)
	}
	f.s.Lock()
	f.s.files[h] = true
	f.s.Unlock()
	return h, nil
}

type list []os.FileInfo

func (l list) ListAt(out []os.FileInfo, o int64) (int, error) {
	if o >= int64(len(l)) {
		return 0, io.EOF
	}
	n := copy(out, l[o:])
	if n < len(out) {
		return n, io.EOF
	}
	return n, nil
}
