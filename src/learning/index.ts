/**
 * Learning / discovery helpers for the in-app tutorial.
 */

export {
	REQUIRED_TUTORIAL_IDS,
	REQUIRED_TUTORIAL_TITLES,
	TUTORIAL_SECTION_DEFS,
	TUTORIAL_SECTIONS,
	getTutorialSectionById,
	resolveTutorialSections,
	type TutorialIconName,
	type TutorialSection,
	type TutorialSectionDef,
} from './tutorialSections'
export { DiscoveryHintModal } from './DiscoveryHintModal'
export {
	DEFAULT_UI_HINTS,
	UI_HINTS_SCHEMA_VERSION,
	UI_HINTS_STORAGE_KEY,
	dismissCombinedHint,
	dismissShareHint,
	getUiHints,
	markLearningTipShown,
	normalizeUiHints,
	recordCalendarVisitForShareHint,
	saveUiHints,
	shouldShowCombinedHint,
	shouldShowLearningTip,
	type UiHintsState,
} from './uiHints'
