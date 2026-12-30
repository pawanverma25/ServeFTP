package app.serveftp.network

import java.net.Inet4Address
import java.net.NetworkInterface

internal object NetworkMonitor {
    fun addresses(): List<String> =
        runCatching {
            NetworkInterface
                .getNetworkInterfaces()
                .toList()
                .filter {
                    it.isUp && !it.isLoopback && it.name.matches(Regex("(wlan|ap|swlan|softap|wifi|bridge|br)[a-zA-Z0-9_.-]*"))
                }.flatMap { it.inetAddresses.toList() }
                .filterIsInstance<Inet4Address>()
                .mapNotNull { it.hostAddress }
        }.getOrDefault(emptyList())
}
