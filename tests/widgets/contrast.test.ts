/**
 * Widget chip contrast — independently check WCAG 4.5:1 against soft backgrounds.
 */

import {
	contrastRatio,
	resolveWidgetChipColors,
} from '@/src/widgets/contrast'
import { colors, shiftPalette } from '@/src/theme/tokens'

describe('resolveWidgetChipColors', () => {
	const tokens = [
		'day',
		'night',
		'off',
		'vacation',
		'sick',
		'morning',
		'evening',
	] as const

	for (const token of tokens) {
		it(`meets 4.5:1 for light chip (${token})`, () => {
			const raw = shiftPalette(token, colors.light)
			const chip = resolveWidgetChipColors(
				raw.background,
				raw.foreground,
				'light',
			)
			expect(contrastRatio(chip.foreground, chip.background)).toBeGreaterThanOrEqual(
				4.5,
			)
		})

		it(`meets 4.5:1 for dark chip (${token})`, () => {
			const raw = shiftPalette(token, colors.dark)
			const chip = resolveWidgetChipColors(
				raw.background,
				raw.foreground,
				'dark',
			)
			expect(contrastRatio(chip.foreground, chip.background)).toBeGreaterThanOrEqual(
				4.5,
			)
		})
	}
})
