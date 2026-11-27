/**
 * In-app tutorial / learning catalogue.
 * Structure is locale-neutral; copy lives in i18n catalogs under learning.*.
 */

import type { ComponentProps } from 'react'
import type { Ionicons } from '@expo/vector-icons'

import type { MessageKey } from '@/src/i18n/dictionaries'
import { translate } from '@/src/i18n/translate'
import type { AppLocale } from '@/src/i18n/locale'

export type TutorialIconName = ComponentProps<typeof Ionicons>['name']

export type TutorialSectionDef = {
	/** Stable id for tests and keys — not shown as developer jargon in UI. */
	id: string
	icon: TutorialIconName
	titleKey: MessageKey
	paragraphKeys: readonly MessageKey[]
	bulletKeys?: readonly MessageKey[]
	routeKeys?: readonly MessageKey[]
}

export type TutorialSection = {
	id: string
	title: string
	icon: TutorialIconName
	paragraphs: string[]
	routes?: string[]
	bullets?: string[]
}

/**
 * Full built-in guide. Order matches the release-polish product brief.
 * Copy is resolved via MessageKey so every locale stays in parity.
 */
export const TUTORIAL_SECTION_DEFS: readonly TutorialSectionDef[] = [
	{
		id: 'your_schedule',
		icon: 'calendar-outline',
		titleKey: 'learning.section.your_schedule.title',
		paragraphKeys: [
			'learning.section.your_schedule.p1',
			'learning.section.your_schedule.p2',
		],
		bulletKeys: [
			'learning.section.your_schedule.b1',
			'learning.section.your_schedule.b2',
		],
	},
	{
		id: 'calendar',
		icon: 'grid-outline',
		titleKey: 'learning.section.calendar.title',
		paragraphKeys: [
			'learning.section.calendar.p1',
			'learning.section.calendar.p2',
		],
		bulletKeys: [
			'learning.section.calendar.b1',
			'learning.section.calendar.b2',
		],
		routeKeys: ['learning.route.calendar'],
	},
	{
		id: 'edit_day',
		icon: 'create-outline',
		titleKey: 'learning.section.edit_day.title',
		paragraphKeys: [
			'learning.section.edit_day.p1',
			'learning.section.edit_day.p2',
		],
		bulletKeys: [
			'learning.section.edit_day.b1',
			'learning.section.edit_day.b2',
			'learning.section.edit_day.b3',
			'learning.section.edit_day.b4',
		],
		routeKeys: [
			'learning.route.calendar',
			'learning.route.pickDay',
			'learning.route.editDay',
		],
	},
	{
		id: 'family_schedules',
		icon: 'people-outline',
		titleKey: 'learning.section.family_schedules.title',
		paragraphKeys: [
			'learning.section.family_schedules.p1',
			'learning.section.family_schedules.p2',
		],
		bulletKeys: ['learning.section.family_schedules.b1'],
		routeKeys: [
			'learning.route.more',
			'learning.route.mySchedules',
			'learning.route.addSchedule',
		],
	},
	{
		id: 'combined_calendar',
		icon: 'git-compare-outline',
		titleKey: 'learning.section.combined_calendar.title',
		paragraphKeys: [
			'learning.section.combined_calendar.p1',
			'learning.section.combined_calendar.p2',
			'learning.section.combined_calendar.p3',
		],
		routeKeys: [
			'learning.route.moreMySchedules',
			'learning.route.calendarCombined',
		],
	},
	{
		id: 'share_schedule',
		icon: 'share-outline',
		titleKey: 'learning.section.share_schedule.title',
		paragraphKeys: [
			'learning.section.share_schedule.p1',
			'learning.section.share_schedule.p2',
			'learning.section.share_schedule.p3',
		],
		routeKeys: [
			'learning.route.calendar',
			'learning.route.targetMonth',
			'learning.route.share',
			'learning.route.pdf',
		],
	},
	{
		id: 'today',
		icon: 'sunny-outline',
		titleKey: 'learning.section.today.title',
		paragraphKeys: [
			'learning.section.today.p1',
			'learning.section.today.p2',
		],
		routeKeys: ['learning.route.today'],
	},
	{
		id: 'statistics',
		icon: 'bar-chart-outline',
		titleKey: 'learning.section.statistics.title',
		paragraphKeys: ['learning.section.statistics.p1'],
		bulletKeys: [
			'learning.section.statistics.b1',
			'learning.section.statistics.b2',
			'learning.section.statistics.b3',
		],
		routeKeys: ['learning.route.statistics'],
	},
	{
		id: 'salary',
		icon: 'cash-outline',
		titleKey: 'learning.section.salary.title',
		paragraphKeys: [
			'learning.section.salary.p1',
			'learning.section.salary.p2',
			'learning.section.salary.p3',
		],
		routeKeys: ['learning.route.more', 'learning.route.salary'],
	},
	{
		id: 'notifications',
		icon: 'notifications-outline',
		titleKey: 'learning.section.notifications.title',
		paragraphKeys: [
			'learning.section.notifications.p1',
			'learning.section.notifications.p2',
		],
		routeKeys: ['learning.route.more', 'learning.route.notifications'],
	},
	{
		id: 'backup',
		icon: 'archive-outline',
		titleKey: 'learning.section.backup.title',
		paragraphKeys: [
			'learning.section.backup.p1',
			'learning.section.backup.p2',
			'learning.section.backup.p3',
		],
		routeKeys: ['learning.route.more', 'learning.route.backup'],
	},
] as const

/** Required section ids for release polish acceptance (order-sensitive). */
export const REQUIRED_TUTORIAL_IDS = [
	'your_schedule',
	'calendar',
	'edit_day',
	'family_schedules',
	'combined_calendar',
	'share_schedule',
	'today',
	'statistics',
	'salary',
	'notifications',
	'backup',
] as const

/** @deprecated Prefer REQUIRED_TUTORIAL_IDS — kept for older docs. */
export const REQUIRED_TUTORIAL_TITLES = REQUIRED_TUTORIAL_IDS

/** Resolve localized tutorial cards for the active UI locale. */
export function resolveTutorialSections (
	locale: AppLocale,
): TutorialSection[] {
	return TUTORIAL_SECTION_DEFS.map((def) => ({
		id: def.id,
		icon: def.icon,
		title: translate(locale, def.titleKey),
		paragraphs: def.paragraphKeys.map((key) => translate(locale, key)),
		bullets: def.bulletKeys?.map((key) => translate(locale, key)),
		routes: def.routeKeys?.map((key) => translate(locale, key)),
	}))
}

/** Backward-compatible Russian baseline for structural tests. */
export const TUTORIAL_SECTIONS: readonly TutorialSection[] =
	resolveTutorialSections('ru')

export function getTutorialSectionById (
	id: string,
	locale: AppLocale = 'ru',
): TutorialSection | undefined {
	return resolveTutorialSections(locale).find((section) => section.id === id)
}
