# Development

Install Node.js 22.13 or later with npm, Go 1.27.5 or later, JDK 21 and Android Studio. Set JAVA_HOME to the JDK and ANDROID_HOME to the SDK. Install SDK Platform 37, Build Tools 37.0.0, Platform Tools, NDK 27.1.12297006 and CMake 3.22.1 through SDK Manager.

Run the [quick start](../../README.md#run-locally) from the repository root. On PowerShell use npm.cmd if script execution is restricted. An optional local Go installation under .tools/go takes precedence over PATH. The first setup downloads dependencies and installs gomobile and gobind under .tools/bin.

- Run `npm run build:engine` after Go changes and reinstall the development build with `npm run android`.
- Run `npm run setup` after Expo config or plugin changes. It applies prebuild with --no-clean.
- Preview cleanup with `npm run clean -- --dry-run`. The actual clean command removes generated APK, AAB and engine libraries. Run setup again afterward.

## Troubleshooting

For Windows filename errors use a short checkout path and rerun setup to apply the CMake path limit. If the Java daemon runs out of memory, close the emulator and finish packaging before relaunching it. For missing SDK components run `npm run doctor`. If a device using 16 KB pages cannot load Go, rebuild the AAR with the repository script and reinstall the app.
