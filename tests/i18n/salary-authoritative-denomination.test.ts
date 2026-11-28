/**
 * P1-2 Phase 4.2 — Salary screens/forms must use persisted denomination,
 * not the global UI currency preference.
 *
 * Behavioral tests exercise SalarySettingsForm save/parse and the same
 * resolve + format path SalaryScreen / StatsScreen use for display.
 */

import React from 'react'
import { act, create } from 'react-test-renderer'

import { SalarySettingsForm } from '@/src/components/SalarySettingsForm'
import {
	defaultSalarySettings,
	normalizeSalaryCurrency,
	resolveAuthoritativeSalaryCurrency,
	withSalaryCurrency,
	type SalarySettings,
} from '@/src/domain'
import {
	formatMoneyFromMinor,
	I18nProvider,
	parseMoneyToMinor,
} from '@/src/i18n'
import {
	readUiPreferences,
	writeUiPreferences,
} from '@/src/i18n/preferences'
import { ThemeProvider } from '@/src/theme'

jest.mock('@react-native-async-storage/async-storage', () =>
	jest.requireActual(
		'@react-native-async-storage/async-storage/jest/async-storage-mock',
	),
)

async function flush (): Promise<void> {
	await act(async () => {
		await Promise.resolve()
		await Promise.resolve()
	})
}

function idrSalary (amountMinor: number): SalarySettings {
	return withSalaryCurrency(
		{
			...defaultSalarySettings(),
			enabled: true,
			mode: 'hourly',
			hourlyRateMinor: amountMinor,
		},
		'IDR',
	)
}

describe('P1-2 authoritative salary denomination (behavioral)', () => {
	beforeEach(async () => {
		await writeUiPreferences({
			locale: 'en',
			weekStart: 'locale',
			currency: 'RUB',
		})
	})

	it('A: IDR salary + RUB UI preference displays IDR 12345, not RUB 123.45', async () => {
		const settings = idrSalary(12345)
		const auth = resolveAuthoritativeSalaryCurrency(settings, 'RUB')
		expect(auth.currencyCode).toBe('IDR')
		expect(auth.currencyMinorScale).toBe(1)
		// Same path SalaryScreen uses after the fix.
		const shown = formatMoneyFromMinor(
			settings.hourlyRateMinor,
			auth.currencyCode,
			'en',
		)
		expect(shown).toMatch(/12.?345/)
		expect(shown).not.toMatch(/123[.,]45/)
		const rubMisread = formatMoneyFromMinor(12345, 'RUB', 'en')
		expect(rubMisread).toMatch(/123/)
		expect(shown).not.toEqual(rubMisread)
	})

	it('B: new form with IDR preference saves IDR/scale 1 for input 12345', async () => {
		await writeUiPreferences({
			locale: 'en',
			weekStart: 'locale',
			currency: 'IDR',
		})
		let saved: SalarySettings | null = null
		let renderer: ReturnType<typeof create> | null = null
		await act(async () => {
			renderer = create(
				React.createElement(
					ThemeProvider,
					null,
					React.createElement(
						I18nProvider,
						null,
						React.createElement(SalarySettingsForm, {
							initial: null,
							firstOpen: true,
							onSave: (next) => {
								saved = next
							},
						}),
					),
				),
			)
			await flush()
		})
		const root = renderer!.root
		const fields = root.findAll(
			(node) =>
				typeof node.props?.onChangeText === 'function' &&
				typeof node.props?.value === 'string',
		)
		expect(fields.length).toBeGreaterThan(0)
		const rateField = fields[0]
		await act(async () => {
			rateField.props.onChangeText('12345')
		})
		const saveButtons = root.findAll(
			(node) => typeof node.props?.onPress === 'function',
		)
		const save = saveButtons.find((node) => {
			const label = node.props?.label ?? node.props?.accessibilityLabel
			return typeof label === 'string' && /save|сохранить/i.test(label)
		})
		expect(save).toBeTruthy()
		await act(async () => {
			save!.props.onPress()
		})
		expect(saved).not.toBeNull()
		expect(saved!.currencyCode).toBe('IDR')
		expect(saved!.currencyMinorScale).toBe(1)
		expect(saved!.hourlyRateMinor).toBe(12345)
	})

	it('C: legacy RUB without metadata stays 12345 → RUB 123.45', () => {
		const legacy = {
			...defaultSalarySettings(),
			hourlyRateMinor: 12345,
		} as SalarySettings
		delete (legacy as { currencyCode?: string }).currencyCode
		delete (legacy as { currencyMinorScale?: number }).currencyMinorScale
		const normalized = normalizeSalaryCurrency(legacy as never)
		expect(normalized.currencyCode).toBe('RUB')
		expect(normalized.currencyMinorScale).toBe(100)
		expect(normalized.hourlyRateMinor).toBe(12345)
		const shown = formatMoneyFromMinor(12345, 'RUB', 'ru')
		expect(shown).toMatch(/123/)
	})

	it('D: language preference changes leave denomination untouched', async () => {
		const settings = idrSalary(12345)
		for (const locale of ['ru', 'en', 'id', 'ru'] as const) {
			await writeUiPreferences({
				locale,
				weekStart: 'locale',
				currency: 'RUB',
			})
			const prefs = await readUiPreferences()
			expect(prefs.currency).toBe('RUB')
			const auth = resolveAuthoritativeSalaryCurrency(
				settings,
				prefs.currency as 'RUB',
			)
			expect(auth.currencyCode).toBe('IDR')
			expect(settings.hourlyRateMinor).toBe(12345)
			const shown = formatMoneyFromMinor(
				settings.hourlyRateMinor,
				auth.currencyCode,
				locale,
			)
			expect(shown).toMatch(/12.?345/)
		}
	})

	it('E: editing existing IDR salary while UI preference is RUB does not reinterpret', async () => {
		await writeUiPreferences({
			locale: 'en',
			weekStart: 'locale',
			currency: 'RUB',
		})
		const initial = idrSalary(12345)
		let saved: SalarySettings | null = null
		let renderer: ReturnType<typeof create> | null = null
		await act(async () => {
			renderer = create(
				React.createElement(
					ThemeProvider,
					null,
					React.createElement(
						I18nProvider,
						null,
						React.createElement(SalarySettingsForm, {
							initial,
							onSave: (next) => {
								saved = next
							},
						}),
					),
				),
			)
			await flush()
		})
		const root = renderer!.root
		const saveButtons = root.findAll(
			(node) => typeof node.props?.onPress === 'function',
		)
		const save = saveButtons.find((node) => {
			const label = node.props?.label ?? node.props?.accessibilityLabel
			return typeof label === 'string' && /save|сохранить/i.test(label)
		})
		await act(async () => {
			save!.props.onPress()
		})
		expect(saved!.currencyCode).toBe('IDR')
		expect(saved!.currencyMinorScale).toBe(1)
		expect(saved!.hourlyRateMinor).toBe(12345)
		// Parsing with UI RUB would have treated "12345" as 1_234_500 kopecks.
		const rubParse = parseMoneyToMinor('12345', 'RUB')
		expect(rubParse.ok && rubParse.value).toBe(1_234_500)
		expect(saved!.hourlyRateMinor).not.toBe(1_234_500)
	})

	it('F: backup-restored foreign denomination drives form/display currency', () => {
		const restored = withSalaryCurrency(
			{ ...defaultSalarySettings(), hourlyRateMinor: 9900, enabled: true },
			'USD',
		)
		const auth = resolveAuthoritativeSalaryCurrency(restored, 'RUB')
		expect(auth.currencyCode).toBe('USD')
		const shown = formatMoneyFromMinor(
			restored.hourlyRateMinor,
			auth.currencyCode,
			'en',
		)
		expect(shown).toMatch(/\$|USD|99/)
		expect(shown).not.toMatch(/₽/)
	})
})
