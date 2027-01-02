package app.serveftp.notification

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.drawable.Icon
import app.serveftp.R
import app.serveftp.Sharing
import app.serveftp.server.ServerController.launch

internal object ServerNotification {
    fun create(
        context: Context,
        text: String,
    ): Notification {
        val manager = context.getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(NotificationChannel("share", "File sharing", NotificationManager.IMPORTANCE_LOW))
        val flags = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        return Notification
            .Builder(context, "share")
            .setSmallIcon(R.drawable.ic_serve)
            .setContentTitle("ServeFTP · Secure sharing")
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setCategory(Notification.CATEGORY_SERVICE)
            .setContentText(text)
            .setOngoing(true)
            .setContentIntent(PendingIntent.getActivity(context, 0, launch(context), flags))
            .addAction(
                Notification.Action
                    .Builder(
                        Icon.createWithResource(context, R.drawable.ic_serve),
                        "Stop sharing",
                        PendingIntent.getService(context, 1, Intent(context, Sharing::class.java).setAction("stop"), flags),
                    ).build(),
            ).build()
    }
}
