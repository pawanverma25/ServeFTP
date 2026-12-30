# Security model

Use a trusted local network. Keep ports off the public internet. Verify the displayed fingerprints before accepting a client prompt. Explicit FTPS requires TLS for authentication and data connections. SFTP permits file operations only. Configuring an SSH public key leaves password login enabled.

Read-only is the safest preset. Upload allows creation and Full permits destructive changes. Anyone with valid credentials inherits the chosen access level. Revoke access by stopping sharing and changing the password or removing authorized keys.

The application stores settings encrypted with an Android Keystore key. Revealing or copying credentials exposes them on the screen or clipboard. Diagnostic entries use predefined text, with additional filtering for exports. Inspect shared files before sending them. Exported copies outside the app are outside its retention policy.

The optional SSH field accepts one OpenSSH public key, with an optional trailing comment. Authorized-key options and additional key lines are rejected. The server also validates the protocol, access preset and ports before opening any listeners, including when started from a widget.
