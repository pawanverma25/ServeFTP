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
import app.serveftp.server.ControlState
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
        val state = ServerController.control(ready)
        val glyph =
            when (state) {
                ControlState.ON -> R.drawable.serve_on
                ControlState.OFF -> R.drawable.serve_off
                ControlState.STARTING -> R.drawable.serve_starting
                ControlState.SETUP -> R.drawable.serve_setup
                ControlState.ERROR -> R.drawable.serve_error
            }
        val threshold =
            (
                54 *
                    c.resources.configuration.fontScale
                        .coerceAtLeast(1f) + 56
            ).coerceAtMost(218f)
        val open = PendingIntent.getActivity(c, 3, launch(c), PendingIntent.FLAG_IMMUTABLE)
        val switch =
            if (ready || state.active) {
                PendingIntent.getBroadcast(c, 4, Intent(c, Widget::class.java).setAction("toggle"), PendingIntent.FLAG_IMMUTABLE)
            } else {
                open
            }

        fun layout(
            compact: Boolean,
            expanded: Boolean,
        ) = RemoteViews(c.packageName, R.layout.serve_widget).apply {
            setViewVisibility(R.id.serve_labels, if (compact) View.GONE else View.VISIBLE)
            setTextViewText(R.id.serve_status, state.label)
            setImageViewResource(R.id.serve_toggle, glyph)
            setContentDescription(R.id.serve_toggle, "ServeFTP, ${state.label}. ${state.action}")
            setViewVisibility(R.id.serve_stats, if (expanded && state == ControlState.ON) View.VISIBLE else View.GONE)
            setTextViewText(R.id.serve_stats, ServerController.stats)
            setOnClickPendingIntent(R.id.serve_panel, if (compact) switch else open)
            setOnClickPendingIntent(R.id.serve_toggle, switch)
        }

        if (Build.VERSION.SDK_INT >= 31) {
            val sizes =
                mapOf(
                    SizeF(48f, 48f) to layout(true, false),
                    SizeF(threshold, 48f) to layout(false, false),
                    SizeF(220f, 100f) to layout(false, true),
                )
            m.updateAppWidget(ids, RemoteViews(sizes))
        } else {
            for (id in ids) {
                val options = m.getAppWidgetOptions(id)
                val width = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
                val height = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
                m.updateAppWidget(id, layout(width < threshold, width >= 220 && height >= 100))
            }
        }
    }
}
