package app.serveftp.service

import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import app.serveftp.logging.LogRepository
import app.serveftp.network.NetworkMonitor
import app.serveftp.notification.ServerNotification
import app.serveftp.server.ServerController.address
import app.serveftp.server.ServerController.connections
import app.serveftp.server.ServerController.ports
import app.serveftp.server.ServerController.problem
import app.serveftp.server.ServerController.refresh
import app.serveftp.server.ServerController.refreshWidgets
import app.serveftp.server.ServerController.running
import app.serveftp.server.ServerController.server
import app.serveftp.server.ServerController.stats
import app.serveftp.server.ServerController.worker
import app.serveftp.storage.DocumentTreeAdapter
import app.serveftp.storage.SettingsRepository
import engine.Engine
import org.json.JSONObject

internal fun shutdownReason(
    connected: Boolean,
    minutes: Int,
    idleMillis: Long,
): String? =
    when {
        !connected -> "Network disconnected"
        minutes > 0 && idleMillis >= minutes * 60000L -> "Idle shutdown"
        else -> null
    }

open class SharingService : Service() {
    private val main = Handler(Looper.getMainLooper())

    @Volatile private var cancelled = false
    private var idleSince = 0L
    private var auto = 0
    private var firstSample = true
    private var previousTime = 0L
    private var previousUp = 0L
    private var previousDown = 0L

    override fun onBind(i: Intent?) = null

    override fun onStartCommand(
        intent: Intent?,
        flags: Int,
        startId: Int,
    ): Int {
        if (intent?.action == "stop") {
            stopSelf()
            return START_NOT_STICKY
        }
        if (running) return START_NOT_STICKY
        startForeground(42, ServerNotification.create(this, "Starting secure sharing…"))
        running = true
        problem = ""
        refresh(this)
        worker.execute {
            var reason = "Select a readable folder in Settings"
            try {
                val o = SettingsRepository.load(this)
                val folder = DocumentTreeAdapter(this, o)
                folder.query("/")
                reason = "Connect to Wi-Fi or enable a hotspot and select its address"
                val ips = NetworkMonitor.addresses()
                val host = o.optString("host").ifEmpty { ips.singleOrNull() ?: "" }
                check(host in ips)
                address = host
                o.put("host", host)
                ports =
                    listOfNotNull(
                        if (o.getString("mode") != "SFTP") "FTPS " + o.getInt("ftp") else null,
                        if (o.getString("mode") != "FTPS") "SFTP " + o.getInt("ssh") else null,
                    ).joinToString(" · ")
                auto = o.optInt("auto")
                reason = "Check ports, SSH key and local network permissions"
                val engine = Engine.start(o.toString(), folder)
                synchronized(this) {
                    if (cancelled) {
                        engine.stop()
                        return@execute
                    }
                    server = engine
                }
                LogRepository.log(this, "INFO", "Server", "Started " + ports)
                main.post { if (!cancelled) tick() }
            } catch (e: Exception) {
                if (cancelled) return@execute
                problem = reason
                LogRepository.log(this, "ERROR", "Server", reason)
                stopSelf()
            }
        }
        return START_NOT_STICKY
    }

    private fun tick() {
        val snapshot = JSONObject(server?.snapshot() ?: return)
        val n = snapshot.getJSONArray("clients").length()
        val now = SystemClock.elapsedRealtime()
        val elapsed = if (previousTime == 0L) 0L else now - previousTime
        val up = snapshot.getLong("up")
        val down = snapshot.getLong("down")
        val upload = speed(up - previousUp, elapsed)
        val download = speed(down - previousDown, elapsed)
        previousUp = up
        previousDown = down
        previousTime = now
        val summary = connectionSummary(n)
        val next = "$summary\n↑ $upload    ↓ $download"
        val changed = stats != next
        stats = next
        if (firstSample || n != connections) {
            firstSample = false
            connections = n
            getSystemService(
                NotificationManager::class.java,
            ).notify(42, ServerNotification.create(this, summary))
            refresh(this)
        } else if (changed) {
            refreshWidgets(this)
        }
        if (n > 0 || idleSince == 0L) idleSince = now
        val reason = shutdownReason(address in NetworkMonitor.addresses(), auto, now - idleSince)
        if (reason != null) {
            problem = reason
            LogRepository.log(this, "WARN", "Server", problem)
            stopSelf()
        } else {
            main.postDelayed({ tick() }, 2000)
        }
    }

    @Synchronized override fun onDestroy() {
        cancelled = true
        main.removeCallbacksAndMessages(null)
        val old = server
        server = null
        running = false
        stats = ""
        connections = 0
        worker.execute {
            old?.stop()
            LogRepository.log(this, "INFO", "Server", "Stopped")
        }
        refresh(this)
        super.onDestroy()
    }
}
