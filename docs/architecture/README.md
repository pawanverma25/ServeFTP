# Architecture

The app shell owns navigation and providers. Feature views consume typed hooks and services. The Expo bridge maps requests to Kotlin. Android owns the live server and publishes snapshots to the UI. The tile, widget and notification can operate independently of the JavaScript runtime.

1. The system picker grants access to a document tree. Android stores the grant and encrypted configuration.
2. At startup the foreground service validates storage and selects a network address. Go starts the configured listeners and enforces authentication.
3. Both protocols use a shared file adapter. Android resolves documents inside the selected tree and transfers file descriptor ownership to Go. Go closes each handle.
4. Android updates system controls from service state. Closing the UI leaves the service active. Stopping closes connections and listeners.

See the [design decisions](../decisions/README.md) and [security boundaries](../security/README.md).

Live snapshots include client `ElapsedMS` and file `elapsedMs` measured with the engine clock. Both fields are optional for older engines. They are never persisted. Ship the updated AAR and JavaScript together because earlier clients strictly validate snapshot keys.
