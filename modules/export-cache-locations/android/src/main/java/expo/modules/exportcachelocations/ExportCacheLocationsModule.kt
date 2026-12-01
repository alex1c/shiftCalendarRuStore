package expo.modules.exportcachelocations

import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.IOException

/** Only app-specific Context caches; no shared-storage scan or permissions. */
class ExportCacheLocationsModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("ExportCacheLocations")

        AsyncFunction("getCacheLocations") {
            val context = appContext.reactContext
                ?: throw IllegalStateException("Android application context unavailable")
            // These are exactly the locations used by installed view-shot.
            // expo-print additionally uses cacheDir/Print.
            val internal = context.cacheDir
                ?: throw IOException("Internal cache unavailable")
            val external = context.externalCacheDir // null = legitimately unavailable
            mapOf(
                "internalCacheUri" to inspectedUri(internal),
                "externalCacheUri" to external?.let { inspectedUri(it) },
            )
        }
    }

    private fun inspectedUri(directory: File): String {
        // An absent cache is empty. Existing but uninspectable is a failure.
        if (directory.exists() &&
            (!directory.isDirectory || !directory.canRead() || directory.listFiles() == null)) {
            throw IOException("App cache cannot be inspected")
        }
        return Uri.fromFile(directory).toString()
    }
}
