package app.serveftp.tile

import android.app.PendingIntent
import android.content.Intent
import android.graphics.drawable.Icon
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import app.serveftp.R
import app.serveftp.logging.LogRepository
import app.serveftp.server.ServerController
import app.serveftp.server.ServerController.launch
import app.serveftp.server.ServerController.toggle
import app.serveftp.storage.SettingsRepository

open class ServerTileService : TileService() {
    override fun onStartListening() {
        qsTile?.apply {
            val control = ServerController.control(SettingsRepository.isReady(this@ServerTileService))
            icon = Icon.createWithResource(this@ServerTileService, R.drawable.ic_serve)
            state = if (control.active) Tile.STATE_ACTIVE else Tile.STATE_INACTIVE
            label = "ServeFTP"
            val status = control.subtitle(ServerController.connections)
            contentDescription = "ServeFTP, $status"
            if (Build.VERSION.SDK_INT >= 29) subtitle = status
            if (Build.VERSION.SDK_INT >= 30) stateDescription = status
            updateTile()
        }
    }

    override fun onClick() {
        LogRepository.log(this, "INFO", "Tile", "Toggle requested")
        if (ServerController.running) {
            toggle(this)
        } else if (isLocked) {
            unlockAndRun { startSharing() }
        } else {
            startSharing()
        }
    }

    private fun startSharing() {
        val intent =
            if (SettingsRepository.isReady(this)) {
                Intent(this, StartSharingActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            } else {
                launch(this)
            }
        if (Build.VERSION.SDK_INT >= 34) {
            startActivityAndCollapse(PendingIntent.getActivity(this, 2, intent, PendingIntent.FLAG_IMMUTABLE))
        } else {
            startActivityAndCollapse(intent)
        }
    }
}
