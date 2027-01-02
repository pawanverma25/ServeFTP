package app.serveftp

import android.app.ActivityManager
import android.app.StatusBarManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.graphics.drawable.Icon
import android.os.Build
import android.provider.Settings
import app.serveftp.logging.LogRepository
import app.serveftp.network.HotspotManager
import app.serveftp.network.NetworkMonitor
import app.serveftp.security.CredentialStore
import app.serveftp.server.ServerController
import app.serveftp.storage.SettingsRepository
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray
import org.json.JSONObject

class ServeModule : Module() {
    private val ctx get() = requireNotNull(appContext.reactContext).applicationContext
    private val activity get() = requireNotNull(appContext.currentActivity)

    @Volatile private var settingsRequested = false
    private var picking: Promise? = null
    private val hotspot = HotspotManager()

    override fun definition() =
        ModuleDefinition {
            Name("Serve")
            OnNewIntent { intent ->
                if (intent.action == "android.service.quicksettings.action.QS_TILE_PREFERENCES") {
                    settingsRequested = true
                }
            }
            AsyncFunction("settings") {
                val o = SettingsRepository.visible(ctx)
                o.put(
                    "dynamic",
                    if (Build.VERSION.SDK_INT >= 31) {
                        String.format("#%06X", ctx.getColor(android.R.color.system_accent1_600) and 0xffffff)
                    } else {
                        "#087C68"
                    },
                )
                o.toString()
            }
            AsyncFunction("save") { raw: String ->
                SettingsRepository.update(ctx, JSONObject(raw))
                LogRepository.log(ctx, "INFO", "Settings", "Preferences saved")
                if (!ServerController.running) ServerController.problem = ""
                ServerController.refresh(ctx)
            }
            AsyncFunction("pick") { p: Promise ->
                check(picking == null && !ServerController.running)
                picking = p
                activity.startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(67), 1907)
            }
            OnActivityResult { _, result ->
                if (result.requestCode == 1907) {
                    val p = picking
                    picking = null
                    try {
                        val uri = result.data?.data
                        if (uri == null) {
                            p?.resolve(null)
                        } else {
                            val label = SettingsRepository.chooseFolder(ctx, uri, (result.data?.flags ?: 1) and 3)
                            LogRepository.log(ctx, "INFO", "Storage", "Folder selected")
                            if (!ServerController.running) ServerController.problem = ""
                            ServerController.refresh(ctx)
                            p?.resolve(label)
                        }
                    } catch (e: Exception) {
                        p?.reject("FOLDER", "Cannot access this folder", e)
                    }
                }
            }
            AsyncFunction("status") {
                val o = JSONObject(ServerController.server?.snapshot() ?: "{}")
                val intent = appContext.currentActivity?.intent
                if (settingsRequested || intent?.action == "android.service.quicksettings.action.QS_TILE_PREFERENCES") {
                    o.put("preferences", true)
                    settingsRequested = false
                    intent?.action = Intent.ACTION_MAIN
                }
                o
                    .put(
                        "running",
                        ServerController.running,
                    ).put("address", ServerController.address)
                    .put("ips", JSONArray(NetworkMonitor.addresses()))
                    .put("error", ServerController.problem)
                    .put("usage", LogRepository.usage(ctx))
                    .put("logging", LogRepository.enabled(ctx))
                    .put("verbose", LogRepository.isVerbose(ctx))
                hotspot.credentials()?.let { o.put("hotspot", it) }
                o.toString()
            }
            AsyncFunction("toggle") { ServerController.toggle(ctx) }
            AsyncFunction("disconnect") { id: String ->
                ServerController.server?.disconnect(id)
                Unit
            }
            AsyncFunction("random") { CredentialStore.random(15) }
            AsyncFunction("logs") { limit: Int -> LogRepository.read(ctx, limit) }
            AsyncFunction("reset") {
                check(!ServerController.running && picking == null) { "Stop sharing before clearing app data." }
                check(
                    ctx.getSystemService(ActivityManager::class.java).clearApplicationUserData(),
                ) { "Use Android Settings to clear app storage." }
            }
            AsyncFunction("logging") { enabled: Boolean -> LogRepository.setEnabled(ctx, enabled) }
            AsyncFunction("clear") { LogRepository.clear(ctx) }
            AsyncFunction("event") { name: String -> LogRepository.event(ctx, name) }
            AsyncFunction("option") { name: String ->
                val a = activity
                when (name) {
                    "tile" ->
                        if (Build.VERSION.SDK_INT >= 33) {
                            a
                                .getSystemService(
                                    StatusBarManager::class.java,
                                ).requestAddTileService(
                                    ComponentName(ctx, SwitchTile::class.java),
                                    "ServeFTP",
                                    Icon.createWithResource(ctx, R.drawable.ic_serve),
                                    a.mainExecutor,
                                ) {
                                }
                        } else {
                            error("Edit Quick Settings to add ServeFTP")
                        }
                    "widget" ->
                        check(
                            AppWidgetManager.getInstance(ctx).requestPinAppWidget(ComponentName(ctx, Widget::class.java), null, null),
                        )
                    "wifi" -> a.startActivity(Intent(Settings.ACTION_WIRELESS_SETTINGS))
                    "verbose" -> LogRepository.toggleVerbose(ctx)
                    "hotspot" -> hotspot.toggle(ctx)
                }
                Unit
            }
        }
}
