/**
 * Durable AsyncStorage persistence for independent ads / analytics purposes.
 *
 * Deny journal is written before the main record so a failed preference write
 * cannot revive an older grant. Corrupt / untrusted / version-mismatched reads
 * fail closed (undecided purposes) so optional SDKs stay off.
 *
 * Version fields are mandatory — missing schema/policy versions are never
 * silently upgraded to the current constants.
 *
 * Pattern adapted from bloodPressureDiaryRuStore consent-persistence
 * (SHA 8d74ef20) — AsyncStorage instead of FileSystem to match this app.
 */

import AsyncStorage from '@react-native-async-storage/async-storage'

import { isLocalDataWipeInProgress } from './local-data-mutation-gate'
import {
	CONSENT_POLICY_VERSION,
	CONSENT_SCHEMA_VERSION,
	type ConsentStorageStatus,
	type PersistedPrivacyConsent,
	type PurposeDecision,
} from './consent-types'

export type { PersistedPrivacyConsent, PurposeDecision, ConsentStorageStatus }

const STORAGE_KEY = '@shiftcalendar/privacy-consent-v1'
const DENY_INTENT_KEY = '@shiftcalendar/privacy-consent-deny-intent'

const UNDECIDED: PersistedPrivacyConsent = {
	schemaVersion: CONSENT_SCHEMA_VERSION,
	policyVersion: CONSENT_POLICY_VERSION,
	analytics: null,
	ads: null,
	updatedAtIso: null,
	storageStatus: 'ok',
}

let writeChain: Promise<unknown> = Promise.resolve()

/**
 * Parses a disk document. Returns null for any malformed / incomplete record
 * (including missing version fields). Does not coerce versions to current.
 */
function parsePurposes (raw: unknown): PersistedPrivacyConsent | null {
	if (!raw || typeof raw !== 'object') {
		return null
	}
	const obj = raw as Record<string, unknown>

	// Strict: missing versions must never be silently upgraded.
	if (typeof obj.schemaVersion !== 'number') {
		return null
	}
	if (typeof obj.policyVersion !== 'number') {
		return null
	}
	if (!Number.isFinite(obj.schemaVersion) || !Number.isFinite(obj.policyVersion)) {
		return null
	}

	const analytics =
		obj.analytics === 'granted' || obj.analytics === 'denied'
			? obj.analytics
			: null
	const ads =
		obj.ads === 'granted' || obj.ads === 'denied' ? obj.ads : null

	// Malformed purpose values (present but not granted/denied) reject the record.
	if (
		obj.analytics !== undefined &&
		obj.analytics !== null &&
		analytics === null
	) {
		return null
	}
	if (obj.ads !== undefined && obj.ads !== null && ads === null) {
		return null
	}

	return {
		schemaVersion: obj.schemaVersion,
		policyVersion: obj.policyVersion,
		analytics,
		ads,
		updatedAtIso:
			typeof obj.updatedAtIso === 'string' ? obj.updatedAtIso : null,
		storageStatus: 'ok',
	}
}

/**
 * True when a persisted record is usable for durable restore.
 * Schema/policy version mismatches force re-consent (not silent upgrade).
 */
export function isPersistedConsentValidForRestore (
	record: PersistedPrivacyConsent,
): boolean {
	if (record.storageStatus !== 'ok') {
		return false
	}
	if (record.schemaVersion !== CONSENT_SCHEMA_VERSION) {
		return false
	}
	if (record.policyVersion !== CONSENT_POLICY_VERSION) {
		return false
	}
	return record.analytics !== null && record.ads !== null
}

async function readJsonKey (
	key: string,
): Promise<
	| { kind: 'missing' }
	| { kind: 'error' }
	| { kind: 'corrupt' }
	| { kind: 'present'; value: unknown }
> {
	try {
		const body = await AsyncStorage.getItem(key)
		if (body == null) {
			return { kind: 'missing' }
		}
		try {
			return { kind: 'present', value: JSON.parse(body) }
		} catch {
			return { kind: 'corrupt' }
		}
	} catch {
		return { kind: 'error' }
	}
}

/** Optional awaitable barriers for race tests — production leaves these null. */
let readBarrierForTests: (() => Promise<void>) | null = null
let writeBarrierForTests: (() => Promise<void>) | null = null

/** Test-only: pause consent reads before storage access. */
export function setConsentReadBarrierForTests (
	barrier: (() => Promise<void>) | null,
): void {
	readBarrierForTests = barrier
}

/** Test-only: pause consent writes before storage access. */
export function setConsentWriteBarrierForTests (
	barrier: (() => Promise<void>) | null,
): void {
	writeBarrierForTests = barrier
}

/** Reads saved preferences — callers gate SDKs via consent-policy, not raw disk. */
export async function readPersistedPrivacyConsent (): Promise<PersistedPrivacyConsent> {
	// Skip barriers during wipe so internal dual-deny / scrub cannot deadlock.
	if (readBarrierForTests && !isLocalDataWipeInProgress()) {
		await readBarrierForTests()
	}
	const denyProbe = await readJsonKey(DENY_INTENT_KEY)
	if (denyProbe.kind === 'error') {
		return { ...UNDECIDED, storageStatus: 'untrusted' }
	}
	if (denyProbe.kind === 'corrupt') {
		return { ...UNDECIDED, storageStatus: 'corrupt' }
	}

	let deny: PersistedPrivacyConsent | null = null
	if (denyProbe.kind === 'present') {
		deny = parsePurposes(denyProbe.value)
		if (!deny || (deny.analytics !== 'denied' && deny.ads !== 'denied')) {
			return { ...UNDECIDED, storageStatus: 'corrupt' }
		}
	}

	const withRevocations = (
		saved: PersistedPrivacyConsent,
	): PersistedPrivacyConsent => ({
		...saved,
		analytics: deny?.analytics === 'denied' ? 'denied' : saved.analytics,
		ads: deny?.ads === 'denied' ? 'denied' : saved.ads,
	})

	const mainProbe = await readJsonKey(STORAGE_KEY)
	if (mainProbe.kind === 'error') {
		return { ...UNDECIDED, storageStatus: 'untrusted' }
	}
	if (mainProbe.kind === 'corrupt') {
		return { ...UNDECIDED, storageStatus: 'corrupt' }
	}
	if (mainProbe.kind === 'present') {
		const parsed = parsePurposes(mainProbe.value)
		if (!parsed || parsed.analytics === null || parsed.ads === null) {
			return { ...UNDECIDED, storageStatus: 'corrupt' }
		}
		return withRevocations(parsed)
	}

	return withRevocations({ ...UNDECIDED })
}

export type WritePrivacyConsentInput = {
	analytics: PurposeDecision
	ads: PurposeDecision
}

/**
 * Best-effort: remove the main grant record so a failed denial cannot revive
 * an older grant on the next cold start. Deny journal may still remain.
 */
async function scrubMainGrantRecord (): Promise<void> {
	try {
		await AsyncStorage.removeItem(STORAGE_KEY)
	} catch {
		/* ignore — fail closed at runtime regardless */
	}
}

/**
 * Persists the independent purpose pair. Write failures propagate —
 * callers must not enable SDKs after a failed write.
 *
 * Limitation: AsyncStorage is not transactional across keys. The deny journal
 * reduces (does not mathematically eliminate) grant-revival races under
 * abrupt process death between journal and main writes.
 */
export async function writePersistedPrivacyConsent (
	input: WritePrivacyConsentInput,
): Promise<PersistedPrivacyConsent> {
	if (writeBarrierForTests && !isLocalDataWipeInProgress()) {
		await writeBarrierForTests()
	}
	const updatedAtIso = new Date().toISOString()
	const next: PersistedPrivacyConsent = {
		schemaVersion: CONSENT_SCHEMA_VERSION,
		policyVersion: CONSENT_POLICY_VERSION,
		analytics: input.analytics,
		ads: input.ads,
		updatedAtIso,
		storageStatus: 'ok',
	}

	const run = async (): Promise<PersistedPrivacyConsent> => {
		const payload = JSON.stringify({
			schemaVersion: next.schemaVersion,
			policyVersion: next.policyVersion,
			analytics: next.analytics,
			ads: next.ads,
			updatedAtIso,
		})

		const hasDeny =
			input.analytics === 'denied' || input.ads === 'denied'
		if (hasDeny) {
			try {
				await AsyncStorage.setItem(DENY_INTENT_KEY, payload)
			} catch {
				try {
					await AsyncStorage.setItem(STORAGE_KEY, payload)
				} catch (error) {
					await scrubMainGrantRecord()
					throw error
				}
				await AsyncStorage.removeItem(DENY_INTENT_KEY).catch(
					() => undefined,
				)
				return next
			}
		}

		try {
			await AsyncStorage.setItem(STORAGE_KEY, payload)
		} catch (error) {
			if (hasDeny) {
				// Deny journal already written — keep it; scrub stale grant body.
				await scrubMainGrantRecord()
			}
			throw error
		}
		await AsyncStorage.removeItem(DENY_INTENT_KEY).catch(() => undefined)
		return next
	}

	const pending = writeChain.then(run, run)
	writeChain = pending.then(
		() => undefined,
		() => undefined,
	)
	return pending
}

/** Clears consent records (local wipe / tests). Does not touch vendor servers. */
export async function clearPersistedPrivacyConsent (): Promise<void> {
	await AsyncStorage.multiRemove([STORAGE_KEY, DENY_INTENT_KEY])
}

export function resetConsentWriteQueueForTests (): void {
	writeChain = Promise.resolve()
}

export function getConsentStorageKeysForTests () {
	return {
		main: STORAGE_KEY,
		denyIntent: DENY_INTENT_KEY,
	}
}
