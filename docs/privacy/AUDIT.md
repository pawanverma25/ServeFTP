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

## Observed results on January 2, 2027

Tested [revision b49c820](https://github.com/pawanverma25/ServeFTP/commit/b49c820) using the [signed preview](https://expo.dev/accounts/hellboundhero/projects/serveftp/builds/d929e5c6-3578-403d-b931-f5540df479b6) on a disposable Android 14 emulator. [CI passed](https://github.com/pawanverma25/ServeFTP/actions/runs/53327105129) including Android unit tests, APK inspection, app coverage and engine race tests. Local verification passed 33 Jest tests and nine Go tests including FTPS and SFTP loopback transfers. The production npm audit found no known advisories at test time.

- Confirmed with aapt that the preview omitted legacy storage, overlay, background location and advertising ID permissions. Fine location was capped at API 32.
- Disabled logging, cleared history, force-stopped and relaunched. Recording remained disabled with zero entries. Selected a disposable folder, denied notifications, started and stopped sharing, opened the offline policy, then confirmed deletion. Android closed the app, the persisted folder grant disappeared and the sample file survived. Relaunch showed setup.
- **Open network finding.** Android netstats had no package UID record immediately after installation. After first launch it attributed 94,649 transmitted and 10,041,007 received bytes to the UID, tagged 0x30006001. The same tag occurred under other packages. The emulator packet capture stayed at 16,563 bytes across those samples and cannot explain these counters. Repeated launch, background and server startup samples showed unchanged foreground counters. A subsequent sample after stopping and resetting also showed 40 bytes each way under the background bucket. Neither recipient nor content was established. Do not infer either personal data transmission or zero collection from this test.
- Before Play submission repeat on physical hardware using per-app traffic attribution and a separate clean-install control. Compare install-only, cold launch, offline launch and client transfers. Identify the responsible component, remove any unnecessary automatic transmission and reconcile the policy and Data safety answers. Verify export cleanup across process death, verbose expiry, migration and backup restore on hardware. Native export expiry tests cover the filename and age logic only. The Play AAB, live hotspot and external-client transfers on device were not tested in this run.
