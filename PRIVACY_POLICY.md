# ServeFTP Privacy Policy

**Last updated:** January 2, 2027

ServeFTP turns your Android phone into a file server. You choose a folder, decide what connected users can do, and control when sharing starts and stops.

> [!NOTE]
> **Summary:** ServeFTP transfers files directly between your phone and connected clients. We do not run a file relay, sell your information, or automatically receive your logs. Sharing can continue in the background until you stop the server.

## 1. Information Collection and Use

- **No account required.** Your server username and password are for connecting to your phone. You do not register with us.
- **Local settings.** ServeFTP uses Android Keystore to protect encrypted settings, credentials, server identity and the selected folder reference. Preferences for logging and operational status are also stored on your device.
- **Live activity.** The app processes network addresses, file names, transfer sizes, session durations and hotspot details to operate the server. Widgets and notifications can display status and transfer statistics.

## 2. File Access and Storage

Android’s folder picker grants access to the folder you select. Clients with valid credentials can reconnect while the server is running. Read-only access allows browsing and downloading. Upload access also permits creating files and folders. Full access permits overwriting, moving, renaming and deleting files.

ServeFTP uses explicit FTPS or SFTP to encrypt file transfers. Use a trusted network and verify the server identity before accepting a connection. Connection QR codes omit the password. Copying credentials puts them on the system clipboard.

Stop the server to disconnect clients. Change the password and remove unwanted authorized keys before restarting. To reset the app, stop sharing and choose **Settings → Privacy → Delete app data**. Android closes ServeFTP and clears its local settings, credentials, server identity, folder grants and history. You can also clear app storage in Android settings or uninstall.

Resetting the app leaves shared files, uploaded files, clipboard history and copies held by recipients untouched. You must manage those separately.

## 3. Device Permissions

| Permission or access | Purpose |
| --- | --- |
| Android folder picker | Read the chosen folder and make changes when you allow them. |
| Internet, network state and local network | Select a network interface and accept connections from file transfer clients. |
| Wi-Fi state and control | Check connectivity and create or stop an optional local hotspot. |
| Nearby Wi-Fi devices or precise location | Android requires nearby device access for the hotspot on newer versions and location permission on Android 12L or earlier. ServeFTP does not request GPS coordinates or track your location. |
| Foreground service and notifications | Keep sharing active in the background and provide a status notification with a stop control. |
| Vibration | Provide feedback when you use the server controls. |

You can review or revoke permissions in Android settings. Some features may stop working if you revoke access.

## 4. Diagnostics and Local Logs

Local logging is enabled by default. Events can include timestamps, sign-in outcomes, server ports, errors and byte counts. The diagnostic recorder filters messages before saving them to the app’s private database.

- **Recording.** In Logs, you can disable recording, clear history or enable extra detail for 15 minutes. Disabling recording keeps existing entries.
- **Retention.** The default is seven days. You can change this in Settings. ServeFTP removes expired entries when reading or writing logs. Entries may remain while the app is inactive, and the record limit can remove them sooner.
- **Export.** You choose whether to send a filtered TXT or JSON file through Android’s share sheet. ServeFTP attempts to delete its temporary copy ten minutes after the sheet closes and checks for expired exports on later launches. Receiving apps may keep separate copies.

## 5. Third-Party Services and Advertising

ServeFTP includes no advertising or behavioral analytics service. We do not operate a cloud file store. A document provider you select may synchronize files with its own servers. Google Play, Android and your device manufacturer may process installation or diagnostic information under their own policies.

If you contact us, we receive the information you submit and your return address. We use it to respond and keep it only as needed to resolve the request or meet legal obligations. Public posts are subject to the hosting service’s policies.

## 6. Children’s Privacy

ServeFTP is a general-purpose utility and is not directed to children. We do not knowingly seek personal information from children. Please contact us if a child has sent us personal information.

## 7. Changes to This Privacy Policy

We will publish changes here, update the revision date and request consent when required.

## 8. Contact and Open Source

Depending on where you live, you may have rights to access, correct, delete, restrict, object to or obtain a copy of personal information, withdraw consent or complain to a privacy regulator. We cannot remotely inspect or erase your phone.

For private questions or requests about information you sent us, use the developer email under **App support** on ServeFTP’s Google Play listing. Before launch, you can request a private contact channel through the public issue tracker. Do not post personal information, credentials, connection details or logs in a public issue.

- **Developer:** Pawan Verma
- **Repository:** https://github.com/pawanverma25/ServeFTP
- **Public issue tracker:** https://github.com/pawanverma25/ServeFTP/issues
