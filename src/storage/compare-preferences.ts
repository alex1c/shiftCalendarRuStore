/**
 * Last-selected compare profile IDs — no duplicated schedule payloads.
 * Writes go through the shared local-data mutation gate.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { runLocalDataWrite } from '@/src/privacy/local-data-mutation-gate'

export const COMPARE_PREFERENCES_STORAGE_KEY =
	'@shiftcalendar/compare-preferences-v1'

export type ComparePreferences = {
	firstProfileId: string | null
	secondProfileId: string | null
}

export const DEFAULT_COMPARE_PREFERENCES: ComparePreferences = {
	firstProfileId: null,
	secondProfileId: null,
}

function isId (value: unknown): value is string {
	return typeof value === 'string' && value.length > 0 && value.length < 128
}

export function normalizeComparePreferences (
	raw: unknown,
): ComparePreferences {
	if (!raw || typeof raw !== 'object') {
		return { ...DEFAULT_COMPARE_PREFERENCES }
	}
	const obj = raw as Record<string, unknown>
	return {
		firstProfileId: isId(obj.firstProfileId) ? obj.firstProfileId : null,
		secondProfileId: isId(obj.secondProfileId) ? obj.secondProfileId : null,
	}
}

export async function readComparePreferences (): Promise<ComparePreferences> {
	try {
		const body = await AsyncStorage.getItem(COMPARE_PREFERENCES_STORAGE_KEY)
		if (!body) {
			return { ...DEFAULT_COMPARE_PREFERENCES }
		}
		return normalizeComparePreferences(JSON.parse(body))
	} catch {
		return { ...DEFAULT_COMPARE_PREFERENCES }
	}
}

export async function writeComparePreferences (
	prefs: ComparePreferences,
): Promise<boolean> {
	const normalized = normalizeComparePreferences(prefs)
	const result = await runLocalDataWrite(async () => {
		await AsyncStorage.setItem(
			COMPARE_PREFERENCES_STORAGE_KEY,
			JSON.stringify(normalized),
		)
		return true
	})
	return result.ok === true
}
