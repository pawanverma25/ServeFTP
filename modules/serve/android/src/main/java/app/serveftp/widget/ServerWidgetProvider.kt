package app.serveftp.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.util.SizeF
import android.view.View
import android.widget.RemoteViews
import app.serveftp.R
import app.serveftp.Widget
import app.serveftp.logging.LogRepository
import app.serveftp.server.ServerController
import app.serveftp.server.ServerController.launch
import app.serveftp.server.ServerController.toggle
import app.serveftp.storage.SettingsRepository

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
        if (ids.isEmpty()) return
        val ready = SettingsRepository.isReady(c)
        val status = ServerController.status(ready)
        val action =
            when {
                ServerController.running -> "Stop"
                ready -> "Start"
                else -> "Set up"
            }
        val open = PendingIntent.getActivity(c, 3, launch(c), PendingIntent.FLAG_IMMUTABLE)
        val switch =
            if (ready) {
                PendingIntent.getBroadcast(c, 4, Intent(c, Widget::class.java).setAction("toggle"), PendingIntent.FLAG_IMMUTABLE)
            } else {
                open
            }

        fun layout(
            compact: Boolean,
            expanded: Boolean,
        ) = RemoteViews(c.packageName, R.layout.serve_widget).apply {
            setViewVisibility(R.id.serve_title, if (compact) View.GONE else View.VISIBLE)
            setTextViewText(R.id.serve_title, "ServeFTP\n$status")
            setTextViewText(R.id.serve_toggle, if (compact) status else action)
            setContentDescription(R.id.serve_toggle, "ServeFTP, $status. $action")
            setViewVisibility(R.id.serve_stats, if (expanded) View.VISIBLE else View.GONE)
            setTextViewText(R.id.serve_stats, ServerController.stats)
            setOnClickPendingIntent(R.id.serve_panel, if (compact) switch else open)
            setOnClickPendingIntent(R.id.serve_toggle, switch)
        }

        if (Build.VERSION.SDK_INT >= 31) {
            val sizes =
                mapOf(
                    SizeF(48f, 48f) to layout(true, false),
                    SizeF(110f, 48f) to layout(false, false),
                    SizeF(220f, 100f) to layout(false, true),
                )
            m.updateAppWidget(ids, RemoteViews(sizes))
        } else {
            for (id in ids) {
                val options = m.getAppWidgetOptions(id)
                val width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
                val height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT)
                m.updateAppWidget(id, layout(width < 110, width >= 220 && height >= 100))
            }
        }
    }
}
