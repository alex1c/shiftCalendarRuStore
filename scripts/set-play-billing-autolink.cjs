/**
 * Compatibility wrapper — prefer scripts/prepare-store-native.cjs.
 * Keeps historical call sites (build-qa-apk.ps1) working.
 */
require('./prepare-store-native.cjs')
