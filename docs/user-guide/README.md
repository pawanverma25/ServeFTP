# Connecting a client

1. Connect both devices to the same network. For direct sharing, use Settings → Network → Create local hotspot and join it on the other device. Alternatively enable a hotspot in Android network settings. Pick the phone's address when more than one is available.
2. On Home, tap Choose folder. Use a dedicated, local folder, ideally empty for first tests. Android's file picker grants access to that tree. Changing folders resets access to read-only.
3. Start the server and allow notifications and requested network permissions. Use Home to reveal or copy the generated password. QR codes omit it.
4. In FileZilla, use Site Manager → FTP → Require explicit FTP over TLS, passive mode, port 2121. In WinSCP, use SFTP on port 2222. Enter the displayed host and credentials. Compare the SHA-256 certificate or SSH host fingerprint on the phone with the client prompt **before accepting**. Self-signed certificates require manual verification. FTPS requires private data connections with TLS session reuse.
5. Stop sharing from Home, the notification, tile or widget. Stop before editing server settings. Reconnect after a network change. Closing the screen leaves the foreground service active.

Read only permits listing and downloads. Upload also permits new files and folders. Full permits overwrite, rename, move and removal, including permanent deletion. Use disposable files when testing. Storage providers vary in support for seek, move and rename. Interrupted writes may leave partial files. Clients that set timestamps or permissions may report unsupported operations. A private SSH key belongs on the client. Paste only the matching OpenSSH public key into Settings. Password login remains enabled.

Use Home to request the tile or widget. On Android below 13 use the Quick Settings edit menu. On launchers without widget pinning, add the widget from the home screen. Expand horizontally for connection information. If a hotspot cannot start, check location services on older Android versions, disable tethering conflicts or use Android settings. Guest Wi-Fi isolation can prevent connections. Avoid forwarding ports to the internet.
