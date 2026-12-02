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
	const variantRaw = process.env.APP_VARIANT?.trim().toLowerCase()
	const isProduction = variantRaw === 'production'
	// Internal device-QA APK: separate package, demo ads, embedded JS.
	// Never used for store submission.
	const isQa = variantRaw === 'qa'
	const storeId = resolveStoreIdForConfig(process.env.APP_STORE, {
		requireExplicit: isProduction || isQa,
		developmentDefault: 'rustore',
	})

	const previousExtra =
		config.extra && typeof config.extra === 'object' ? config.extra : {}

	const appVariant = isProduction
		? 'production'
		: isQa
			? 'qa'
			: 'development'

	// Keep android.package (= Java/Kotlin namespace + BuildConfig) unchanged for
	// QA. applicationId is overridden to *.qa by withQaApplicationId so the
	// installed package never replaces production RuStore.
	const next: ExpoConfig = {
		...(config as ExpoConfig),
		name: isQa
			? `${(config as ExpoConfig).name ?? 'Shift Calendar'} QA`
			: (config as ExpoConfig).name,
		scheme: isQa ? 'shiftcalendarqa' : config.scheme,
		extra: {
			...previousExtra,
			appVariant,
			storeId,
			// Optional QA/region simulation. Embedded into app.config so release
			// bundles honor EXPO_PUBLIC_PRIVACY_REGION even when Metro does not
			// inline process.env for indirect readers.
			privacyRegion:
				process.env.EXPO_PUBLIC_PRIVACY_REGION?.trim() || undefined,
			// F2 QA only: embed so release QA APKs honor NPA-after-refuse without
			// relying solely on Metro inlining of process.env readers.
			// Never embed into production — accidental env leakage must not
			// change Google Play / RuStore store binaries.
			adsNpaAfterRefuse:
				isQa && process.env.EXPO_PUBLIC_ADS_NPA_AFTER_REFUSE === '1'
					? '1'
					: undefined,
			qaApplicationId: isQa
				? 'com.calculatorplatform.shiftcalendar.qa'
				: undefined,
			// UMP opt-in only (Phase 9.4 default off). AdMob id read solely when enabled.
			enableGoogleUmp:
				process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP === '1'
					? '1'
					: undefined,
			admobApplicationId:
				process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP === '1'
					? process.env.EXPO_PUBLIC_ADMOB_APPLICATION_ID?.trim() ||
						undefined
					: undefined,
			umpDebugGeography:
				isQa &&
				process.env.EXPO_PUBLIC_ENABLE_GOOGLE_UMP === '1' &&
				process.env.EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY?.trim()
					? process.env.EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY.trim()
					: undefined,
			// Phase 9.4 commercial inventory verification on QA package only.
			qaCommercialAds:
				isQa && process.env.EXPO_PUBLIC_QA_COMMERCIAL_ADS === '1'
					? '1'
					: undefined,
		},
	}
	return next
}
