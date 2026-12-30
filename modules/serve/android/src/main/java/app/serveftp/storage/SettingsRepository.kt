package app.serveftp.storage

import android.content.Context
import android.net.Uri
import androidx.documentfile.provider.DocumentFile
import app.serveftp.security.CredentialStore
import org.json.JSONObject

internal object SettingsRepository {
    fun prefs(c: Context) = c.getSharedPreferences("serve", 0)

    fun isReady(c: Context) = prefs(c).getBoolean("ready", false)

    @Synchronized private fun save(
        c: Context,
        o: JSONObject,
    ) {
        check(prefs(c).edit().putString("config", CredentialStore.encrypt(o.toString())).commit())
    }

    @Synchronized fun load(c: Context): JSONObject {
        val raw =
            prefs(c).getString("config", null) ?: return JSONObject(
                """{
                "user":"serveftp","ftp":2121,"ssh":2222,"min":50000,"max":50020,
                "idle":300,"rate":0,"limit":5,"access":"Read only","mode":"Both",
                "theme":"System","accent":"#087C68","host":"","auto":0,"days":7,"mb":10
                }""",
            ).put("password", CredentialStore.random(15))
                .put("key", CredentialStore.random(64))
                .also { save(c, it) }

        return JSONObject(CredentialStore.decrypt(raw))
    }

    fun visible(c: Context): JSONObject =
        load(c).apply {
            remove("key")
            remove("tree")
        }

    @Synchronized fun update(
        c: Context,
        incoming: JSONObject,
    ) {
        val o = load(c)
        for (k in incoming.keys()) if (k !in setOf("key", "tree", "folder", "dynamic")) o.put(k, incoming.get(k))
        save(c, o)
        prefs(c)
            .edit()
            .putInt("days", o.getInt("days"))
            .putInt("mb", o.getInt("mb"))
            .putBoolean("ready", o.has("tree"))
            .apply()
    }

    @Synchronized fun chooseFolder(
        c: Context,
        uri: Uri,
        flags: Int,
    ): String {
        val resolver = c.contentResolver
        resolver.takePersistableUriPermission(uri, flags)
        val root = checkNotNull(DocumentFile.fromTreeUri(c, uri))
        check(root.canRead())
        val o = load(c)
        val old = o.optString("tree")
        val label = root.name ?: "Shared"
        save(c, o.put("folder", label).put("tree", uri.toString()).put("access", "Read only"))
        if (old.isNotBlank() && old != uri.toString()) runCatching { resolver.releasePersistableUriPermission(Uri.parse(old), 3) }
        prefs(c).edit().putBoolean("ready", true).apply()
        return label
    }
}
