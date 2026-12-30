package app.serveftp.server

import android.app.KeyguardManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.service.quicksettings.TileService
import app.serveftp.Sharing
import app.serveftp.SwitchTile
import app.serveftp.Widget
import app.serveftp.logging.LogRepository
import app.serveftp.storage.SettingsRepository
import engine.Server
import java.util.concurrent.Executors

internal object ServerController {
    @Volatile var server: Server? = null

    @Volatile var running = false

    @Volatile var problem = ""

    @Volatile var address = ""

    @Volatile var ports = ""

    @Volatile var stats = ""

    fun status(ready: Boolean) =
        when {
            server != null -> "On"
            running -> "Starting…"
            !ready -> "Set up"
            else -> "Off"
        }

    val worker = Executors.newSingleThreadExecutor()

    fun launch(c: Context) = c.packageManager.getLaunchIntentForPackage(c.packageName)!!.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

    fun toggle(c: Context) {
        if (running) {
            c.stopService(Intent(c, Sharing::class.java))
            return
        }
        if (!SettingsRepository.isReady(c) || c.getSystemService(KeyguardManager::class.java).isDeviceLocked) {
            c.startActivity(launch(c))
            return
        }
        try {
            c.startForegroundService(Intent(c, Sharing::class.java))
        } catch (
            e: Exception,
        ) {
            problem = "Open ServeFTP to start sharing"
            LogRepository.log(c, "ERROR", "Server", problem)
        }
    }

    fun refresh(c: Context) {
        TileService.requestListeningState(c, ComponentName(c, SwitchTile::class.java))
        refreshWidgets(c)
    }

    fun refreshWidgets(c: Context) {
        val m = AppWidgetManager.getInstance(c)
        Widget().onUpdate(c, m, m.getAppWidgetIds(ComponentName(c, Widget::class.java)))
    }
}
