package app.serveftp.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.widget.RemoteViews
import app.serveftp.R
import app.serveftp.Widget
import app.serveftp.logging.LogRepository
import app.serveftp.server.ServerController
import app.serveftp.server.ServerController.launch
import app.serveftp.server.ServerController.toggle
import app.serveftp.storage.SettingsRepository
import org.json.JSONObject

open class ServerWidgetProvider : AppWidgetProvider() {
    override fun onReceive(
        c: Context,
        i: Intent,
    ) {
        if (i.action == "toggle") {
            LogRepository.log(c, "INFO", "Widget", "Toggle requested")
            toggle(c)
        } else {
            super.onReceive(c, i)
        }
    }

    override fun onAppWidgetOptionsChanged(
        c: Context,
        m: AppWidgetManager,
        id: Int,
        options: Bundle,
    ) {
        onUpdate(c, m, intArrayOf(id))
    }

    override fun onUpdate(
        c: Context,
        m: AppWidgetManager,
        ids: IntArray,
    ) {
        for (id in ids) {
            val big = m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH) > 190
            val v = RemoteViews(c.packageName, R.layout.serve_widget)
            val s = ServerController.server
            val label =
                if (!ServerController.running) {
                    "ServeFTP · Off"
                } else if (s == null) {
                    "Starting…"
                } else if (big) {
                    ServerController.address + " · " + JSONObject(s.snapshot()).getJSONArray("clients").length() + " clients\n" +
                        ServerController.ports
                } else {
                    "ServeFTP · On"
                }
            v.setTextViewText(R.id.serve_title, label)
            v.setTextViewText(R.id.serve_toggle, if (ServerController.running) "Stop" else "Start")
            val open = PendingIntent.getActivity(c, 3, launch(c), PendingIntent.FLAG_IMMUTABLE)
            v.setOnClickPendingIntent(R.id.serve_title, open)
            v.setOnClickPendingIntent(
                R.id.serve_toggle,
                if (!SettingsRepository.isReady(c)) {
                    open
                } else {
                    PendingIntent.getBroadcast(c, 4, Intent(c, Widget::class.java).setAction("toggle"), PendingIntent.FLAG_IMMUTABLE)
                },
            )
            m.updateAppWidget(id, v)
        }
    }
}
