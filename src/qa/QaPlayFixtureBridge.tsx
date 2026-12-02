/**
 * QA-only listener for `shiftcalendarqa://play-fixture?locale=…`.
 *
 * Applies a deterministic screenshot fixture, reloads language/currency
 * from storage, and refreshes in-memory schedules so widgets rebuild
 * from the new snapshot. Renders nothing. Production identity never
 * subscribes.
 */

import { useEffect } from 'react'
import { Linking } from 'react-native'

import { useAppBootstrap } from '@/src/features/bootstrap/AppBootstrap'
import { useI18n } from '@/src/i18n'
import { isProductionAppIdentity } from '@/src/config/app-identity'

import {
	applyPlayScreenshotFixture,
	assertPlayFixturesAvailable,
	parsePlayFixtureLocale,
} from './play-screenshot-fixtures'

export function QaPlayFixtureBridge () {
	const { reloadPreferences } = useI18n()
	const { refreshSchedule, ready } = useAppBootstrap()

	useEffect(() => {
		if (!ready) {
			return
		}
		if (isProductionAppIdentity()) {
			return
		}
		try {
			assertPlayFixturesAvailable()
		} catch {
			return
		}

		let cancelled = false

		const handleUrl = async (url: string | null) => {
			const locale = parsePlayFixtureLocale(url)
			if (!locale || cancelled) {
				return
			}
			const proof = await applyPlayScreenshotFixture(locale)
			if (cancelled) {
				return
			}
			await reloadPreferences()
			await refreshSchedule()
			// Capture scripts wait for this exact line in logcat.
			console.log(`PLAY_FIXTURE_OK ${JSON.stringify(proof)}`)
		}

		const subscription = Linking.addEventListener('url', (event) => {
			void handleUrl(event.url)
		})
		void Linking.getInitialURL().then((url) => {
			void handleUrl(url)
		})

		return () => {
			cancelled = true
			subscription.remove()
		}
	}, [ready, reloadPreferences, refreshSchedule])

	return null
}
