/**
 * Discreet export branding — never unpublished Play listing URLs.
 */

import { releaseConfig } from '@/src/config/release'
import type { AppLocale } from '@/src/i18n'
import { translate } from '@/src/i18n/translate'

export type ExportBranding = {
	/** Short brand line printed on PNG / share copy. */
	brandLine: string
	/** Website or verified store URL (plain text — not claimed clickable in PNG). */
	siteLine: string
	/** Optional share-sheet message when the target supports text + file. */
	shareMessage: string
}

/**
 * Resolve store-aware branding for exports.
 * Google Play uses forest-music.ru until the listing is verified live.
 */
export function resolveExportBranding (locale: AppLocale): ExportBranding {
	const siteLine =
		releaseConfig.appUrlVerifiedLive && releaseConfig.pdfAppUrl
			? releaseConfig.pdfAppUrl
			: releaseConfig.developerUrl
	const brandLine = translate(locale, 'export.brandLine', {
		name: releaseConfig.appDisplayName,
	})
	const shareMessage = translate(locale, 'export.shareMessage', {
		name: releaseConfig.appDisplayName,
		url: siteLine,
	})
	return { brandLine, siteLine, shareMessage }
}
