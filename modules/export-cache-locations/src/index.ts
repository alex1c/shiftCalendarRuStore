import { requireNativeModule } from 'expo-modules-core'
import { Platform } from 'react-native'

type CacheLocations = {
	internalCacheUri: string
	externalCacheUri: string | null
}

/** Queried during every deletion/discovery, never optional startup wiring. */
export async function getAndroidExportCacheRoots (): Promise<string[]> {
	if (Platform.OS !== 'android') return []
	// Missing native integration is an error, not an empty discovery result.
	const native = requireNativeModule<{ getCacheLocations: () => Promise<CacheLocations> }>('ExportCacheLocations')
	const locations = await native.getCacheLocations()
	if (!locations || typeof locations.internalCacheUri !== 'string' || !locations.internalCacheUri ||
		(locations.externalCacheUri !== null &&
			(typeof locations.externalCacheUri !== 'string' || !locations.externalCacheUri))) {
		throw new Error('EXPORT_CACHE_LOCATIONS_INVALID')
	}
	return locations.externalCacheUri === null
		? [locations.internalCacheUri]
		: [locations.internalCacheUri, locations.externalCacheUri]
}
