package app.serveftp.tile

import android.app.Activity
import app.serveftp.server.ServerController

// A tile service alone may lack permission to start a foreground service.
// Handle the user's start request from a resumed, private activity instead.
class StartSharingActivity : Activity() {
    override fun onPostResume() {
        super.onPostResume()
        if (!isFinishing && !ServerController.running) {
            ServerController.toggle(this)
        }
        finish()
    }
}
