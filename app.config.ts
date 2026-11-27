import type { ConfigContext, ExpoConfig } from 'expo/config'

/**
 * Expo app config — overlays store identity onto static app.json.
 *
 * Production:
 *   APP_VARIANT=production
 *   APP_STORE=rustore|googleplay
 *
 * NOTE: Do not import TypeScript modules from `src/` here. Expo compiles
 * app.config.ts to a temporary CJS file that can only `require` plain JS.
 * Keep store resolution inlined (mirrors `src/config/store.ts`).
 */

type StoreId = 'rustore' | 'googleplay'

function resolveStoreIdForConfig (
	raw: string | undefined,
	options: { requireExplicit: boolean; developmentDefault: StoreId },
): StoreId {
	const trimmed = raw?.trim().toLowerCase()
	if (trimmed === 'rustore' || trimmed === 'googleplay') {
		return trimmed
	}
	if (options.requireExplicit) {
		throw new Error(
			`APP_STORE must be "rustore" or "googleplay" for production (got: ${JSON.stringify(raw ?? '')})`,
		)
	}
	if (trimmed === undefined || trimmed === '') {
		return options.developmentDefault
	}
	throw new Error(
		`Invalid APP_STORE value: ${JSON.stringify(raw)}. Expected "rustore" or "googleplay".`,
	)
}

export default ({ config }: ConfigContext): ExpoConfig => {
	const isProduction = process.env.APP_VARIANT === 'production'
	const storeId = resolveStoreIdForConfig(process.env.APP_STORE, {
		requireExplicit: isProduction,
		developmentDefault: 'rustore',
	})

	const previousExtra =
		config.extra && typeof config.extra === 'object' ? config.extra : {}

	// `config` from app.json is a partial ExpoConfig at the TS level; spreading
	// preserves runtime fields while satisfying ExpoConfig's required `name`.
	const next: ExpoConfig = {
		...(config as ExpoConfig),
		extra: {
			...previousExtra,
			appVariant: isProduction ? 'production' : 'development',
			storeId,
		},
	}
	return next
}
