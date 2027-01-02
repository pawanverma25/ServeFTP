package app.serveftp.logging

import android.content.Context
import android.content.pm.ApplicationInfo
import app.serveftp.logging.LogDatabase.open
import app.serveftp.storage.SettingsRepository.prefs
import org.json.JSONArray
import org.json.JSONObject

internal object LogRepository {
    fun enabled(c: Context) = prefs(c).getBoolean("logging", true)

    @Synchronized fun setEnabled(
        c: Context,
        enabled: Boolean,
    ) {
        check(
            prefs(c)
                .edit()
                .putBoolean("logging", enabled)
                .remove("debug")
                .commit(),
        )
    }

    fun isVerbose(c: Context) = prefs(c).getLong("debug", 0) > System.currentTimeMillis()

    fun toggleVerbose(c: Context) {
        if (!enabled(c)) return
        val now = System.currentTimeMillis()
        prefs(c).edit().putLong("debug", if (isVerbose(c)) 0 else now + 900000).apply()
        log(c, "INFO", "Logs", "Diagnostic mode changed")
    }

    fun usage(c: Context) = c.getDatabasePath("events.db").length()

    @Synchronized fun clear(c: Context) {
        open(c).execSQL("DELETE FROM events")
        c.cacheDir
            .listFiles()
            ?.filter { Privacy.expired(it.name, Long.MAX_VALUE) }
            ?.forEach { it.delete() }
    }

    // Only fixed event names cross the React Native boundary. Never persist arbitrary UI text.
    fun event(
        ctx: Context,
        name: String,
    ) {
        when (name) {
            "open" -> {
                ctx.cacheDir
                    .listFiles()
                    ?.filter {
                        Privacy.expired(it.name, System.currentTimeMillis() - it.lastModified())
                    }?.forEach { it.delete() }
                log(ctx, "INFO", "App", "Opened")
            }
            "error" -> log(ctx, "ERROR", "App", "Action failed")
            "debug" -> log(ctx, "DEBUG", "App", "Screen changed")
            "export" -> log(ctx, "INFO", "Logs", "Export prepared")
            "fatal" -> log(ctx, "FATAL", "App", "Interface crashed")
        }
    }

    @Synchronized fun log(
        c: Context,
        l: String,
        tag: String,
        m: String,
    ) {
        if (!enabled(c) || !Privacy.safe(tag, m) || l !in setOf("DEBUG", "INFO", "WARN", "ERROR", "FATAL")) return
        val p = prefs(c)
        val now = System.currentTimeMillis()
        if (l == "DEBUG" && c.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE == 0 && p.getLong("debug", 0) < now) return
        val d = open(c)
        d.execSQL("INSERT INTO events VALUES(?,?,?,?) ", arrayOf<Any>(now, l, tag, m.take(240)))
        d.execSQL(
            "DELETE FROM events WHERE t < ? OR rowid <= (SELECT max(rowid) FROM events)-?",
            arrayOf<Any>(
                now - p.getInt("days", 7) * 86400000L,
                p.getInt("mb", 10) * 2000,
            ),
        )
    }

    fun read(
        c: Context,
        limit: Int,
    ): String {
        open(c).execSQL("DELETE FROM events WHERE t < ?", arrayOf<Any>(System.currentTimeMillis() - prefs(c).getInt("days", 7) * 86400000L))
        val a = JSONArray()
        open(c).rawQuery("SELECT * FROM events ORDER BY rowid DESC LIMIT " + limit, null).use { r ->
            while (r.moveToNext()) {
                a.put(
                    JSONObject()
                        .put("time", r.getLong(0))
                        .put("level", r.getString(1))
                        .put("tag", r.getString(2))
                        .put("message", r.getString(3)),
                )
            }
        }
        return a.toString()
    }
}
