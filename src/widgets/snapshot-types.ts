/**
 * Portable widget snapshot schema (v1).
 *
 * Native AppWidgetProviders read this JSON from app-private storage and
 * render RemoteViews without starting React Native. The JS calendar engine
 * remains the sole source of truth; this file is a derived cache.
 */

export const WIDGET_SNAPSHOT_VERSION = 1 as const

/**
 * Civil-day horizon kept in each snapshot (past + future).
 * Past covers a full current-month grid; future supports long offline use.
 */
export const WIDGET_SNAPSHOT_PAST_DAYS = 45
export const WIDGET_SNAPSHOT_FUTURE_DAYS = 400

export type WidgetDayKind =
	| 'day'
	| 'night'
	| 'off'
	| 'morning'
	| 'afternoon'
	| 'duty24'
	| 'vacation'
	| 'sick'
	| 'dayOff'
	| 'extra'
	| 'overtime'
	| 'custom'

export type WidgetSnapshotDay = {
	/** Stable shift type id (or override synthetic id). */
	shiftId: string
	kind: WidgetDayKind
	/** Localized display label (or user-authored custom name). */
	label: string
	/** Localized / custom short label for calendar cells. */
	shortLabel: string
	startTime: string | null
	endTime: string | null
	/** Hex colors already resolved for light scheme. */
	colorBgLight: string
	colorFgLight: string
	/** Hex colors already resolved for dark scheme. */
	colorBgDark: string
	colorFgDark: string
	isWork: boolean
	isOvernight: boolean
	is24h: boolean
	/** Override type when the day is overridden; otherwise null. */
	overrideType: string | null
}

export type WidgetSnapshotProfile = {
	id: string
	name: string
	/** Civil date → precomputed day. Missing dates mean outside horizon. */
	days: Record<string, WidgetSnapshotDay>
}

export type WidgetSnapshotCopy = {
	setupRequired: string
	openApp: string
	expired: string
	tomorrow: string
	today: string
	noProfile: string
	profileDeleted: string
}

export type WidgetSnapshot = {
	version: typeof WIDGET_SNAPSHOT_VERSION
	generatedAtIso: string
	/** Inclusive civil horizon. */
	horizonStart: string
	horizonEnd: string
	locale: string
	weekStartsOn: 0 | 1
	use24HourClock: boolean
	activeProfileId: string | null
	copy: WidgetSnapshotCopy
	/** Localized weekday short labels starting Sunday (index 0). */
	weekdayLabels: [string, string, string, string, string, string, string]
	/** Localized month names (index 0 = January). */
	monthLabels: [
		string,
		string,
		string,
		string,
		string,
		string,
		string,
		string,
		string,
		string,
		string,
		string,
	]
	profiles: WidgetSnapshotProfile[]
}
