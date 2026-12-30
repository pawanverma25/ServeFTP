# Verification

| Command | Scope |
| --- | --- |
| `npm run verify` | Formatting check, ESLint, TypeScript, Jest and Go checks |
| `npm run lint:kotlin` | Kotlin style with checksum-verified ktlint and JDK 21 |
| `npm run test:engine` | Module verification, gofmt, go vet and protocol tests |
| `npm run test:integration` | Integration cases in Jest |
| `npm run test:coverage` | Jest coverage |
| `npm run test:e2e` | Maestro flows with a connected device and installed app |

Use `npm run format` for Prettier and `npm run format:kotlin` for Kotlin. After setup, run `./gradlew :serve:testDebugUnitTest` inside android, or use gradlew.bat on Windows.

## Device checklist

1. Test clean install, folder selection, denied permissions and revoked grants. Upgrade over an earlier build signed with the same key and check saved credentials, grants, logs and pinned controls.
2. Compare checksums after large transfers over both protocols. Test concurrent clients and interrupted uploads. Use disposable files to verify read-only, upload and full access.
3. Start and stop from Home, widget, tile and notification. Check screen lock, network loss, idle timeout and port conflicts.
4. Repeat over a phone hotspot using a second device. Check system, dark and custom themes after restart.
5. In development and release builds verify search, filtering, pause, clearing and both export formats. Ensure secrets and paths are absent.

## Automated coverage

Run `npm run test:coverage` for the line-coverage gates. Validation and logging utilities require 90%, services, state and hooks require 80%, and shared components require 70%. The coverage report is written to `.artifacts/coverage/`. The UI tests use synthetic native responses. Android storage and network behavior require device verification.
