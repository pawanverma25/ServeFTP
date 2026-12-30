package app.serveftp.logging

import android.content.Context
import android.database.sqlite.SQLiteDatabase

internal object LogDatabase {
    private var db: SQLiteDatabase? = null

    @Synchronized fun open(c: Context): SQLiteDatabase =
        db ?: c.applicationContext.openOrCreateDatabase("events.db", 0, null).also {
            it.execSQL("CREATE TABLE IF NOT EXISTS events(t INTEGER,l TEXT,c TEXT,m TEXT) ")
            db = it
        }
}
