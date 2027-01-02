package app.serveftp.server

internal enum class ControlState(
    val label: String,
    val action: String,
    val active: Boolean = false,
) {
    SETUP("Set up", "Set up sharing"),
    OFF("Off", "Start sharing"),
    STARTING("Starting…", "Stop sharing", true),
    ON("On", "Stop sharing", true),
    ERROR("Error", "Retry sharing"),
    ;

    fun subtitle(connections: Int): String =
        when {
            this == ERROR -> "Needs attention"
            this == SETUP -> "Set up sharing"
            this == ON && connections == 1 -> "1 connection"
            this == ON && connections > 1 -> "$connections connections"
            else -> label
        }
}

internal fun controlState(
    ready: Boolean,
    running: Boolean,
    online: Boolean,
    problem: String,
): ControlState =
    when {
        online -> ControlState.ON
        running -> ControlState.STARTING
        !ready -> ControlState.SETUP
        problem.isNotEmpty() && problem != "Idle shutdown" -> ControlState.ERROR
        else -> ControlState.OFF
    }
