# ServeFTP

Turn an Android 8+ device into a local file server with explicit FTPS and SFTP. Choose one folder, start sharing and connect over Wi-Fi or a phone hotspot. New shares default to read-only.

[Connect a client](docs/user-guide/README.md) · [Architecture](docs/architecture/README.md) · [Development](docs/development/README.md) · [Testing](docs/testing/README.md) · [Builds](docs/deployment/README.md)

## Run locally

Install Node.js 22.13+, Go 1.27.5+, JDK 21 and the [Android prerequisites](docs/development/README.md). Connect an Android device with USB debugging or start an emulator.

```sh
npm ci
npm run doctor
npm run setup
npm run android
```

Setup tests and builds the Go library before generating the Android project. Use a development build because Expo Go cannot load the native server, widget or tile. For an installed development client, restart Metro with `npm start`.

## Repository map

| Directory | Responsibility |
| --- | --- |
| src | App shell, screens, theme, application state and services |
| modules/serve | Expo bridge and Android service, storage, logs and system controls |
| engine | Go file adapters, encrypted protocols and tests |
| plugins | Expo configuration for generated projects |
| scripts | Setup, build, verification and cleanup commands |
| tests | Fixtures, mocks, integration and device flows |

Run `npm run verify` and `npm run lint:kotlin` before review. See [Contributing](CONTRIBUTING.md), [security reporting](SECURITY.md) and the [changelog](CHANGELOG.md).
