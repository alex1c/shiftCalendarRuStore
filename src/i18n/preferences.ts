/**
 * Persist UI locale / week-start / currency preferences in AsyncStorage.
 * Separate from ads consent and schedule data.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { isLocalDataWipeInProgress } from '@/src/privacy/local-data-mutation-gate'

import {
	normalizeCurrencyCode,
	type CurrencyCode,
} from './currency'
import {
	normalizeLocalePreference,
	type LocalePreference,
} from './locale'
import type { WeekStartPreference } from './format'

export const UI_PREFERENCES_STORAGE_KEY = '@shiftcalendar/ui-preferences-v1'

export type UiPreferences = {
	locale: LocalePreference
	weekStart: WeekStartPreference
	currency: CurrencyCode
}

export const DEFAULT_UI_PREFERENCES: UiPreferences = {
	locale: 'system',
	weekStart: 'locale',
	currency: 'RUB',
}

const DEFAULT_PREFS: UiPreferences = DEFAULT_UI_PREFERENCES

function isWeekStart (value: unknown): value is WeekStartPreference {
	return value === 'locale' || value === 'monday' || value === 'sunday'
}

export function normalizeUiPreferences (
	raw: unknown,
): UiPreferences {
	if (!raw || typeof raw !== 'object') {
		return { ...DEFAULT_PREFS }
	}
	const obj = raw as Record<string, unknown>
	return {
		locale: normalizeLocalePreference(
			typeof obj.locale === 'string' ? obj.locale : undefined,
		),
		weekStart: isWeekStart(obj.weekStart) ? obj.weekStart : 'locale',
		currency: normalizeCurrencyCode(
			typeof obj.currency === 'string' ? obj.currency : undefined,
			'RUB',
		),
	}
}

/** Optional awaitable barrier for race tests — production leaves this null. */
let writeBarrierForTests: (() => Promise<void>) | null = null
let readBarrierForTests: (() => Promise<void>) | null = null

/** Test-only: pause preference reads (PDF share dialog title race). */
export function setUiPreferencesReadBarrierForTests (
	barrier: (() => Promise<void>) | null,
): void {
	readBarrierForTests = barrier
}

export async function readUiPreferences (): Promise<UiPreferences> {
	if (readBarrierForTests && !isLocalDataWipeInProgress()) {
		await readBarrierForTests()
	}
	try {
		const body = await AsyncStorage.getItem(UI_PREFERENCES_STORAGE_KEY)
		if (!body) {
			return { ...DEFAULT_PREFS }
		}
		return normalizeUiPreferences(JSON.parse(body))
	} catch {
		return { ...DEFAULT_PREFS }
	}
}

/** Test-only: pause preference writes before AsyncStorage.setItem. */
export function setUiPreferencesWriteBarrierForTests (
	barrier: (() => Promise<void>) | null,
): void {
	writeBarrierForTests = barrier
}

export async function writeUiPreferences (
	prefs: UiPreferences,
): Promise<void> {
	const normalized = normalizeUiPreferences(prefs)
	// Skip barriers during wipe — deletion's own storage scrub must not hang.
	if (writeBarrierForTests && !isLocalDataWipeInProgress()) {
		await writeBarrierForTests()
	}
	await AsyncStorage.setItem(
		UI_PREFERENCES_STORAGE_KEY,
		JSON.stringify(normalized),
	)
}
