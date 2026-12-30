package engine

import (
	"fmt"
	"io"
	"os"
	"time"
)

type handle struct {
	file  *os.File
	m     os.FileInfo
	p     string
	f     *fs
	items list
	write bool
	start time.Time
	bytes int64
}

func (h *handle) Stat() (os.FileInfo, error) { return h.m, nil }

func (h *handle) Name() string { return h.p }

func (h *handle) Sync() error { return h.file.Sync() }

func (h *handle) Truncate(n int64) error {
	if !h.write {
		return os.ErrPermission
	}
	return h.file.Truncate(n)
}

func (h *handle) Seek(n int64, w int) (int64, error) { return h.file.Seek(n, w) }

func (h *handle) count(n int, e error) (int, error) {
	s := h.f.s
	s.Lock()
	h.bytes += int64(n)
	b := h.bytes
	if h.write {
		s.Upload += int64(n)
	} else {
		s.Download += int64(n)
	}
	s.Unlock()
	if s.c.Rate > 0 {
		time.Sleep(time.Duration(float64(b)*1e9/(1024*float64(s.c.Rate))) - time.Since(h.start))
	}
	return n, e
}

func (h *handle) Read(b []byte) (int, error) { return h.count(h.file.Read(b)) }

func (h *handle) ReadAt(b []byte, o int64) (int, error) { return h.count(h.file.ReadAt(b, o)) }

func (h *handle) Write(b []byte) (int, error) {
	if !h.write {
		return 0, os.ErrPermission
	}
	return h.count(h.file.Write(b))
}

func (h *handle) WriteAt(b []byte, o int64) (int, error) {
	if !h.write {
		return 0, os.ErrPermission
	}
	return h.count(h.file.WriteAt(b, o))
}

func (h *handle) WriteString(b string) (int, error) { return h.Write([]byte(b)) }

func (h *handle) Close() error {
	if h.file == nil {
		return nil
	}
	s := h.f.s
	s.Lock()
	delete(s.files, h)
	s.Unlock()
	d := "Download"
	if h.write {
		d = "Upload"
	}
	s.bridge.Log("INFO", "Transfer", d+" closed · "+fmt.Sprint(h.bytes)+" bytes")
	return h.file.Close()
}

func (h *handle) Readdir(n int) ([]os.FileInfo, error) {
	if n > 0 && len(h.items) == 0 {
		return nil, io.EOF
	}
	if n <= 0 || n > len(h.items) {
		n = len(h.items)
	}
	l := h.items[:n]
	h.items = h.items[n:]
	return l, nil
}

func (h *handle) Readdirnames(n int) ([]string, error) {
	items, e := h.Readdir(n)
	var names []string
	for _, m := range items {
		names = append(names, m.Name())
	}
	return names, e
}
