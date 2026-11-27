import type { AppLocale } from '../locale'
import { de } from './de'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { id } from './id'
import { it } from './it'
import { pl } from './pl'
import { ptBR } from './pt-BR'
import { ru, type MessageCatalog, type MessageKey } from './ru'
import { tr } from './tr'

export type { MessageCatalog, MessageKey }

/** All message catalogs keyed by resolved UI locale. */
export const catalogs: Record<AppLocale, MessageCatalog> = {
	ru,
	en,
	de,
	es,
	fr,
	'pt-BR': ptBR,
	it,
	pl,
	tr,
	id,
}

/**
 * Ensures every catalog contains the same keys as the Russian baseline
 * and that no value is empty.
 */
export function assertCatalogCompleteness(): {
	ok: boolean
	missing: Partial<Record<AppLocale, MessageKey[]>>
} {
	const baseline = Object.keys(ru) as MessageKey[]
	const missing: Partial<Record<AppLocale, MessageKey[]>> = {}
	for (const locale of Object.keys(catalogs) as AppLocale[]) {
		const catalog = catalogs[locale]
		const absent = baseline.filter((key) => !(key in catalog) || !catalog[key])
		if (absent.length > 0) {
			missing[locale] = absent
		}
	}
	return { ok: Object.keys(missing).length === 0, missing }
}
