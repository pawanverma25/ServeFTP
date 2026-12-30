module serveftp

go 1.27.5

tool (
	golang.org/x/mobile/cmd/gobind
	golang.org/x/mobile/cmd/gomobile
)

require (
	github.com/fclairamb/ftpserverlib v0.35.1
	github.com/pkg/sftp v1.13.13
	github.com/spf13/afero v1.16.1
	golang.org/x/crypto v0.62.0
	golang.org/x/mobile v0.0.0-20261210021432-8278c22f72ca
)

require (
	github.com/kr/fs v0.1.0 // indirect
	golang.org/x/mod v0.44.0 // indirect
	golang.org/x/sync v0.25.0 // indirect
	golang.org/x/sys v0.51.0 // indirect
	golang.org/x/text v0.45.0 // indirect
	golang.org/x/tools v0.54.0 // indirect
)
