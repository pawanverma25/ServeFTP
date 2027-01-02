# ServeFTP Android privacy review

Review date 2027-01-02. Scope covers the Android production code, TypeScript services, native module, Go engine, npm dependencies and generated permissions. This is an engineering review, not certification of legal compliance.

## Data flow and findings

- No developer backend, tracker integration, ad ID use, automatic diagnostic uploader or cloud relay was identified in the application code. Review bundled SDKs again after any dependency change. Expo build uploads and GitHub CI process developer source and artifacts. Keep production test data, raw packet captures and support messages out of both.
- Android grants access to a selected document tree. Third-party document providers may transmit data independently. The previous grant is released on replacement on a best-effort basis. Settings are encrypted using Android Keystore. Operational flags and the SQLite history use private app storage. Logs are not independently encrypted.
- FTPS requires TLS and data session reuse with active FTP disabled. SFTP uses SSH. Direct clients receive directory entries, files and metadata. Password login remains available with an SSH public key. Users must verify identity and restrict network exposure.
- The foreground service, tile and widget work without the UI. Live snapshots include client addresses and transfer names. Connection URLs and QR codes omit passwords. Screenshots, copied credentials, receiving apps and granted document providers are separate disclosure surfaces.
- A trailing space in the startup filename pattern prevented cleanup after interrupted exports. Fixed for TXT and JSON. Android cache cleanup remains best effort. Clearing logs deletes history and matching exports. No secure media erasure guarantee.
- Native persistence now accepts only fixed events and constrained transfer summaries. Release and debug logging respect the recording switch. Existing installs default to local recording. The optional status field logging and native methods logging(boolean) and reset() require shipping the native module with the JS bundle. Reset delegates to Android clearApplicationUserData and closes the process.
- Legacy storage, overlay and advertising ID permissions are blocked. Backup is disabled with explicit cloud and device transfer exclusions. Check the packaged manifest on every release.

## Verification procedure

Run npm run verify and npm run test:coverage. CI runs Android unit tests, assembles and inspects the APK. Test both installation and upgrade. Confirm recording off survives restart, verbose mode expires, and clearing removes paused history and cache files after an interrupted export. Verify reset removes grants, credentials and history and leaves the selected documents intact.

Use an isolated emulator without accounts. Compare package UID traffic counters before and after launch, idle, background and sharing. Compare to an emulator-only baseline. Device-wide captures alone cannot attribute traffic. Exercise FTPS and SFTP with disposable content, test denial, interruption and disconnect, and distinguish user-selected destinations from automatic transmissions. Inspect the final Play AAB and all variants before release. Never publish raw captures.

## Release review

Confirm publisher identity, support address, effective date, countries and age targeting. Review support mailbox access, service providers, retention and lawful grounds separately. For EU distribution assess [GDPR applicability](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/application-gdpr_en) and document legal grounds and rights. Review [FTC children’s privacy guidance](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions) before targeting children or handling a child’s information. Additional country requirements depend on actual distribution.

Edit the root privacy policy, then run node scripts/privacy.mjs --write. Publish the generated index.html at a stable public HTTPS URL. Verify anonymously without login, editing rights, PDF downloads or region restrictions. Enter the URL in Play Console. This repository does not automatically deploy a website.
