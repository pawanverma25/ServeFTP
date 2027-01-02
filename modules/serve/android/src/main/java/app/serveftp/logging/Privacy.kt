package app.serveftp.logging

internal object Privacy {
    private val tags =
        setOf(
            "App",
            "Auth",
            "Session",
            "Server",
            "Logs",
            "Network",
            "Transfer",
            "Settings",
            "Storage",
            "Tile",
            "Widget",
            "FTPS",
            "SFTP",
        )
    private val messages =
        setOf(
            "Preferences saved",
            "Folder selected",
            "Opened",
            "Action failed",
            "Screen changed",
            "Export prepared",
            "Interface crashed",
            "Diagnostic mode changed",
            "Hotspot unavailable",
            "Open ServeFTP to start sharing",
            "Stopped",
            "Toggle requested",
            "Signed in",
            "Login rejected",
            "Connected",
            "Disconnected",
            "Select a readable folder in Settings",
            "Connect to Wi-Fi or enable a hotspot and select its address",
            "Check ports, SSH key and local network permissions",
            "Network disconnected",
            "Idle shutdown",
        )
    private val transfer = Regex("""(Upload|Download) closed · [0-9]+ bytes""")
    private val started = Regex("""Started (FTPS [0-9]+( · SFTP [0-9]+)?|SFTP [0-9]+)""")
    private val export = Regex("""ServeFTP-[0-9]+[.](txt|json)""")

    fun expired(
        name: String,
        age: Long,
    ) = export.matches(name) && age >= 600000L

    fun safe(
        tag: String,
        message: String,
    ) = tag in tags && (message in messages || transfer.matches(message) || started.matches(message))
}
