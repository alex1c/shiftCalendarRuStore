/**
 * Cycle-position helpers — users pick a day in the pattern, never a raw offset.
 */

/**
 * Rotate `cycle` so `startIndex` becomes index 0.
 * Example: [D,D,V,V] with startIndex 2 → [V,V,D,D].
 */
export function rotateCycleToStartIndex (
	cycle: readonly string[],
	startIndex: number,
): string[] {
	if (cycle.length === 0) {
		return []
	}
	const normalized =
		((startIndex % cycle.length) + cycle.length) % cycle.length
	if (normalized === 0) {
		return [...cycle]
	}
	return [...cycle.slice(normalized), ...cycle.slice(0, normalized)]
}
