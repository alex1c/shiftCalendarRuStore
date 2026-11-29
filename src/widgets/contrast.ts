/**
 * Widget color contrast helpers — WCAG 2.1 relative luminance / contrast.
 * Softens shift chip backgrounds and picks readable foregrounds.
 */

const TARGET_RATIO = 4.5

function clampByte (value: number): number {
	return Math.max(0, Math.min(255, Math.round(value)))
}

/** Parse `#RRGGBB` or `#RGB` into 0–255 channels. */
export function parseHexColor (
	hex: string,
): { r: number; g: number; b: number } | null {
	const raw = hex.trim().replace(/^#/, '')
	if (raw.length === 3) {
		const r = Number.parseInt(raw[0] + raw[0], 16)
		const g = Number.parseInt(raw[1] + raw[1], 16)
		const b = Number.parseInt(raw[2] + raw[2], 16)
		if ([r, g, b].some((n) => Number.isNaN(n))) return null
		return { r, g, b }
	}
	if (raw.length !== 6) return null
	const r = Number.parseInt(raw.slice(0, 2), 16)
	const g = Number.parseInt(raw.slice(2, 4), 16)
	const b = Number.parseInt(raw.slice(4, 6), 16)
	if ([r, g, b].some((n) => Number.isNaN(n))) return null
	return { r, g, b }
}

export function toHex ({ r, g, b }: { r: number; g: number; b: number }): string {
	const h = (n: number) => clampByte(n).toString(16).padStart(2, '0')
	return `#${h(r)}${h(g)}${h(b)}`.toUpperCase()
}

function channelLuminance (channel: number): number {
	const c = channel / 255
	return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance (hex: string): number {
	const rgb = parseHexColor(hex)
	if (!rgb) return 0
	return (
		0.2126 * channelLuminance(rgb.r) +
		0.7152 * channelLuminance(rgb.g) +
		0.0722 * channelLuminance(rgb.b)
	)
}

export function contrastRatio (foreground: string, background: string): number {
	const l1 = relativeLuminance(foreground)
	const l2 = relativeLuminance(background)
	const lighter = Math.max(l1, l2)
	const darker = Math.min(l1, l2)
	return (lighter + 0.05) / (darker + 0.05)
}

/** Blend toward white (amount 0–1) to soften chip backgrounds. */
export function lightenTowardWhite (hex: string, amount: number): string {
	const rgb = parseHexColor(hex)
	if (!rgb) return hex
	const a = Math.max(0, Math.min(1, amount))
	return toHex({
		r: rgb.r + (255 - rgb.r) * a,
		g: rgb.g + (255 - rgb.g) * a,
		b: rgb.b + (255 - rgb.b) * a,
	})
}

/** Blend toward black for dark-scheme soft chips. */
export function darkenTowardBlack (hex: string, amount: number): string {
	const rgb = parseHexColor(hex)
	if (!rgb) return hex
	const a = Math.max(0, Math.min(1, amount))
	return toHex({
		r: rgb.r * (1 - a),
		g: rgb.g * (1 - a),
		b: rgb.b * (1 - a),
	})
}

const LIGHT_INK = '#1C1916'
const DARK_INK = '#F4F0E8'
const LIGHT_MUTED = '#5C564C'
const DARK_MUTED = '#B0A89C'

/**
 * Soften a shift palette pair into a widget chip that meets ≥4.5:1 contrast.
 * Preserves hue identity while avoiding muddy full-bleed backgrounds.
 */
export function resolveWidgetChipColors (
	background: string,
	preferredForeground: string,
	scheme: 'light' | 'dark',
): { background: string; foreground: string } {
	// Light chips: moderate wash — stronger hue than the first 5.2.1 pass,
	// still soft enough for dark ink at ≥4.5:1. Dark chips: lift raw fills
	// toward a mid tone so yellow-on-olive pairs cannot survive.
	const softBg =
		scheme === 'light'
			? lightenTowardWhite(background, 0.55)
			: lightenTowardWhite(
				darkenTowardBlack(background, 0.05),
				0.35,
			)

	const candidates =
		scheme === 'light'
			? [preferredForeground, LIGHT_INK, LIGHT_MUTED, '#000000']
			: [preferredForeground, DARK_INK, DARK_MUTED, '#FFFFFF']

	let best = candidates[0]
	let bestRatio = 0
	for (const candidate of candidates) {
		const ratio = contrastRatio(candidate, softBg)
		if (ratio >= TARGET_RATIO) {
			return { background: softBg, foreground: candidate }
		}
		if (ratio > bestRatio) {
			bestRatio = ratio
			best = candidate
		}
	}

	// Last resort: force near-black / near-white ink on the soft chip.
	const fallback = scheme === 'light' ? LIGHT_INK : DARK_INK
	if (contrastRatio(fallback, softBg) >= TARGET_RATIO) {
		return { background: softBg, foreground: fallback }
	}
	const saferBg = scheme === 'light' ? '#F4F1EA' : '#221F1B'
	return {
		background: saferBg,
		foreground: contrastRatio(best, saferBg) >= TARGET_RATIO ? best : fallback,
	}
}

export const WIDGET_SURFACE_LIGHT = '#FFFDF8'
export const WIDGET_SURFACE_DARK = '#221F1B'
export const WIDGET_TEXT_PRIMARY_LIGHT = LIGHT_INK
export const WIDGET_TEXT_PRIMARY_DARK = DARK_INK
export const WIDGET_TEXT_SECONDARY_LIGHT = LIGHT_MUTED
export const WIDGET_TEXT_SECONDARY_DARK = DARK_MUTED
