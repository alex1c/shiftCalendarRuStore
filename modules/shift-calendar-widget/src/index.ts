/**
 * JS bridge for Android home-screen widgets.
 * iOS / web / Expo Go without native binary: no-ops.
 */

import { NativeModulesProxy, requireNativeModule } from 'expo-modules-core'
import { Platform } from 'react-native'

type ShiftCalendarWidgetNative = {
	writeSnapshot: (json: string) => Promise<void>
	clearSnapshot: () => Promise<void>
	requestUpdateAll: () => Promise<void>
	setWidgetProfile: (widgetId: number, profileId: string | null) => Promise<void>
	getWidgetProfile: (widgetId: number) => Promise<string | null>
}

function loadNative (): ShiftCalendarWidgetNative | null {
	if (Platform.OS !== 'android') {
		return null
	}
	try {
		return requireNativeModule<ShiftCalendarWidgetNative>('ShiftCalendarWidget')
	} catch {
		// Expo Go / missing prebuild — widgets unavailable.
		const proxy = NativeModulesProxy.ShiftCalendarWidget as
			| ShiftCalendarWidgetNative
			| undefined
		return proxy ?? null
	}
}

const native = loadNative()

/** Persist the derived JSON snapshot native widgets read. */
export async function writeWidgetSnapshot (json: string): Promise<void> {
	if (!native) {
		return
	}
	await native.writeSnapshot(json)
}

/** Remove snapshot + instance prefs and refresh widgets to empty state. */
export async function clearWidgetSnapshot (): Promise<void> {
	if (!native) {
		return
	}
	await native.clearSnapshot()
}

/** Ask every AppWidgetProvider to rebuild RemoteViews from disk. */
export async function requestWidgetUpdateAll (): Promise<void> {
	if (!native) {
		return
	}
	await native.requestUpdateAll()
}

/** Bind a widget instance to a profile id (null = follow active profile). */
export async function setWidgetProfile (
	widgetId: number,
	profileId: string | null,
): Promise<void> {
	if (!native) {
		return
	}
	await native.setWidgetProfile(widgetId, profileId)
}

export async function getWidgetProfile (
	widgetId: number,
): Promise<string | null> {
	if (!native) {
		return null
	}
	return native.getWidgetProfile(widgetId)
}

export const isAndroidWidgetSupported =
	Platform.OS === 'android' && native != null
