/**
 * Shared share-return interstitial controller for PDF / PNG / ICS.
 * One opportunity after the system share sheet returns — never stacked
 * per format selection, preview, or generation step.
 */

export type ShareExportFormat = 'pdf' | 'png' | 'ics'

export type ShareExportHooks = {
	setShareSheet: (active: boolean) => void
	requestInterstitial: (trigger: 'schedule_share_return') => Promise<boolean> | boolean
}

/**
 * Run an export+share operation under the shared interstitial policy.
 * `operation` should open the system share sheet and resolve when it returns
 * (success or cancel — Android cannot always distinguish).
 */
export async function runShareExportWithInterstitial (
	hooks: ShareExportHooks,
	operation: () => Promise<void>,
): Promise<{ shared: boolean; error: unknown | null }> {
	hooks.setShareSheet(true)
	let shared = false
	let error: unknown | null = null
	try {
		await operation()
		shared = true
	} catch (err) {
		error = err
	} finally {
		hooks.setShareSheet(false)
	}
	if (shared) {
		// Natural transition after Share activity returns.
		setTimeout(() => {
			void hooks.requestInterstitial('schedule_share_return')
		}, 400)
	}
	return { shared, error }
}
