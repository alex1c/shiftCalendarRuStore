/**
 * Deep-link map for Android widget taps.
 * URLs never carry profile names, shift labels, or sensitive payloads.
 */

import type { LinkingOptions } from '@react-navigation/native'

import type { RootStackParamList } from './types'

/**
 * Schemes: production `shiftcalendar`, QA `shiftcalendarqa`.
 * Paths: `today`, `calendar` (optional focusDate query reserved for later).
 */
export function createRootLinking (
	scheme: string,
): LinkingOptions<RootStackParamList> {
	return {
		prefixes: [`${scheme}://`],
		config: {
			screens: {
				Main: {
					screens: {
						Today: 'today',
						Calendar: {
							path: 'calendar',
							screens: {
								CalendarHome: '',
							},
						},
					},
				},
				Onboarding: 'onboarding',
				AddProfile: 'add-profile',
			},
		},
	}
}
