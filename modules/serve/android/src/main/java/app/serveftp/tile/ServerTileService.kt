package app.serveftp.tile

import android.app.PendingIntent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService
import app.serveftp.logging.LogRepository
import app.serveftp.server.ServerController
import app.serveftp.server.ServerController.launch
import app.serveftp.server.ServerController.toggle
import app.serveftp.storage.SettingsRepository

open class ServerTileService : TileService() {
    override fun onStartListening() {
        qsTile?.apply {
            state = if (ServerController.running) Tile.STATE_ACTIVE else Tile.STATE_INACTIVE
            label = "ServeFTP"
            if (Build.VERSION.SDK_INT >=
                29
            ) {
                subtitle =
                    if (ServerController.server != null) {
                        ServerController.address
                    } else if (ServerController.running) {
                        "Starting"
                    } else {
                        "Off"
                    }
            }
            updateTile()
        }
    }

    override fun onClick() {
        LogRepository.log(this, "INFO", "Tile", "Toggle requested")
        if (!SettingsRepository.isReady(this)) {
            val i = launch(this)
            if (Build.VERSION.SDK_INT >= 34) {
                startActivityAndCollapse(PendingIntent.getActivity(this, 2, i, PendingIntent.FLAG_IMMUTABLE))
            } else {
                startActivityAndCollapse(i)
            }
        } else if (isLocked && !ServerController.running) {
            unlockAndRun { toggle(this) }
        } else {
            toggle(this)
        }
    }
}
