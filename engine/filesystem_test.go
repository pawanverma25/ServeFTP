package engine

import (
	"testing"
)

func TestPermissions(t *testing.T) {
	f := &fs{&Server{bridge: tempFolder{t.TempDir()}, c: config{Access: "Read only"}}}
	for _, p := range []string{"/x", "/a/../x", "../x"} {
		if _, e := f.Create(p); e == nil {
			t.Fatal(p)
		}
	}
	if _, e := f.Stat("../secret"); e == nil {
		t.Fatal("escape")
	}
	if f.Mkdir("/x", 0) == nil || f.Rename("/x", "/y") == nil || f.Remove("/x") == nil {
		t.Fatal("mutation allowed")
	}
}

type recordingFolder struct {
	tempFolder
	operations []string
}

func (r *recordingFolder) Change(action, from, to string) error {
	r.operations = append(r.operations, action+" "+from+" "+to)
	return nil
}

func TestFullAccessDelegatesOnlyValidOperations(t *testing.T) {
	b := &recordingFolder{}
	f := &fs{&Server{bridge: b, c: config{Access: "Full"}}}
	if f.Mkdir("/photos", 0) != nil || f.Rename("/old", "/photos/new") != nil || f.Remove("/photos/new") != nil {
		t.Fatal("allowed change failed")
	}
	if f.Rename("/old", "../outside") == nil || f.Remove("/photos/../outside") == nil || f.Mkdir("/../new", 0) == nil {
		t.Fatal("invalid path reached native storage")
	}
	want := []string{"mkdir /photos ", "rename /old /photos/new", "delete /photos/new "}
	if len(b.operations) != len(want) {
		t.Fatal(b.operations)
	}
	for i, v := range want {
		if b.operations[i] != v {
			t.Fatal(b.operations)
		}
	}
}
