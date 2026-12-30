package app.serveftp.network

import android.content.Context
import android.net.wifi.WifiManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import app.serveftp.logging.LogRepository
import app.serveftp.server.ServerController

internal class HotspotManager {
    @Volatile private var hotspot: WifiManager.LocalOnlyHotspotReservation? = null

    fun credentials(): String? =
        hotspot?.let {
            if (Build.VERSION.SDK_INT >= 30) {
                it.softApConfiguration.ssid + " · " + it.softApConfiguration.passphrase
            } else {
                it.wifiConfiguration?.SSID + " · " + it.wifiConfiguration?.preSharedKey
            }
        }

    fun toggle(ctx: Context) {
        if (hotspot != null) {
            hotspot?.close()
            hotspot = null
        } else {
            ctx.getSystemService(WifiManager::class.java).startLocalOnlyHotspot(
                object : WifiManager.LocalOnlyHotspotCallback() {
                    override fun onStarted(r: WifiManager.LocalOnlyHotspotReservation) {
                        hotspot = r
                        ServerController.problem = ""
                    }

                    override fun onStopped() {
                        hotspot = null
                    }

                    override fun onFailed(reason: Int) {
                        ServerController.problem = "Hotspot unavailable. Try system settings."
                        LogRepository.log(ctx, "WARN", "Network", "Hotspot unavailable")
                    }
                },
                Handler(Looper.getMainLooper()),
            )
        }
    }
}
