package app.serveftp.storage

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import androidx.documentfile.provider.DocumentFile
import app.serveftp.logging.LogRepository
import engine.Bridge
import org.json.JSONArray
import org.json.JSONObject

internal class DocumentTreeAdapter(
    private val context: Context,
    cfg: JSONObject,
) : Bridge {
    private val root = checkNotNull(DocumentFile.fromTreeUri(context, Uri.parse(cfg.getString("tree"))))
    private val access = cfg.getString("access")

    private fun parts(path: String) =
        path.split('/').filter { it.isNotEmpty() && it != "." }.onEach {
            require(it != ".." && it.none { ch -> ch.code < 32 || ch == '\\' })
        }

    private fun find(path: String) = parts(path).fold(root) { dir, n -> checkNotNull(dir.findFile(n)) }

    private fun parent(p: String) = find(p.substringBeforeLast('/', ""))

    override fun query(path: String): String {
        val dir = find(path)
        check(dir.isDirectory && dir.canRead())
        val a = JSONArray()
        for (f in dir.listFiles()) {
            val name = f.name ?: continue
            if (name.any { it.code < 32 || it == '/' || it == '\\' }) continue
            a.put(
                JSONObject()
                    .put("Label", name)
                    .put("Bytes", f.length())
                    .put("Modified", f.lastModified())
                    .put("Dir", f.isDirectory),
            )
        }
        return a.toString()
    }

    @Synchronized override fun open(
        path: String,
        flags: Long,
    ): Long {
        val f =
            if (flags == 3L) {
                check(access == "Upload" || access == "Full")
                val dir = parent(path)
                val name = parts(path).last()
                check(dir.findFile(name) == null)
                checkNotNull(dir.createFile("application/octet-stream", name))
            } else {
                check(flags == 0L || access == "Full")
                find(path)
            }
        check(f.isFile)
        val mode =
            when (flags) {
                0L -> "r"
                1L -> "rw"
                else -> "rwt"
            }
        // Explicitly transfer descriptor ownership to Go. Its handle closes the file.
        return checkNotNull(context.contentResolver.openFileDescriptor(f.uri, mode)).detachFd().toLong()
    }

    @Synchronized override fun change(
        action: String,
        from: String,
        to: String,
    ) {
        check(parts(from).isNotEmpty())
        val name = parts(from).last()
        if (action == "mkdir") {
            check(access == "Upload" || access == "Full")
            val dir = parent(from)
            check(dir.findFile(name) == null && dir.createDirectory(name) != null)
            return
        }
        check(access == "Full")
        val doc = find(from)
        when (action) {
            "delete" -> {
                if (doc.isDirectory) check(doc.listFiles().isEmpty())
                check(doc.delete())
            }
            "rename" -> {
                val dest = parent(to)
                val src = parent(from)
                val next = parts(to).last()
                check(dest.findFile(next) == null)
                if (dest.uri == src.uri) {
                    check(doc.renameTo(next))
                } else {
                    check(dest.findFile(name) == null)
                    val resolver = context.contentResolver
                    val moved = checkNotNull(DocumentsContract.moveDocument(resolver, doc.uri, src.uri, dest.uri))
                    if (name != next) checkNotNull(DocumentsContract.renameDocument(resolver, moved, next))
                }
            }
            else -> error("Unsupported")
        }
    }

    override fun log(
        level: String,
        category: String,
        message: String,
    ) = LogRepository.log(context, level, category, message)
}
