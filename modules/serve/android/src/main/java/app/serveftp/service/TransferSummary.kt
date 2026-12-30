package app.serveftp.service

import java.util.Locale

internal fun connectionSummary(clients: Int): String =
    when (clients) {
        0 -> "Waiting for connections"
        1 -> "1 connection"
        else -> "$clients connections"
    }

internal fun speed(
    bytes: Long,
    elapsed: Long,
): String {
    if (bytes <= 0 || elapsed <= 0) return "0 B/s"
    val rate = bytes * 1000.0 / elapsed
    return when {
        rate >= 1_000_000 -> String.format(Locale.ROOT, "%.1f MB/s", rate / 1_000_000)
        rate >= 1000 -> String.format(Locale.ROOT, "%.1f kB/s", rate / 1000)
        else -> "${rate.toLong()} B/s"
    }
}
