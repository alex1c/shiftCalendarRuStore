/**
 * International + legacy schedule template catalog.
 * Cycles are the source of truth for new templates; portable JSON mirrors them.
 */

import type {
	ScheduleTemplateCategory,
	ScheduleTemplateDefinition,
} from './types'

const D = 'day'
const N = 'night'
const V = 'off'
const M = 'morning'
const A = 'afternoon'
const X = 'duty24'

/** Pitman / Panama shared 2-2-3 day-tour block (14 days). */
export const PITMAN_223_DAY_BLOCK: readonly string[] = [
	D, D, V, V, D, D, D, V, V, D, D, V, V, V,
]

/** Pitman night-tour block (14 days). */
export const PITMAN_223_NIGHT_BLOCK: readonly string[] = [
	N, N, V, V, N, N, N, V, V, N, N, V, V, V,
]

/**
 * Classic DuPont 28-day crew sequence (night-first).
 * Sources: Circadian / getshiftcal DuPont guides.
 */
export const DUPONT_CYCLE: readonly string[] = [
	N, N, N, N, V, V, V,
	D, D, D, V,
	N, N, N, V, V, V,
	D, D, D, D,
	V, V, V, V, V, V, V,
]

/**
 * Continental 2-2-3 (8h morning/afternoon/night), 28 days.
 * Source: Miller PHMSA white paper sequence DDSSNNNOO DDSSSNNOO DDDSSNNOOO.
 */
export const CONTINENTAL_223_CYCLE: readonly string[] = [
	M, M, A, A, N, N, N, V, V,
	M, M, A, A, A, N, N, V, V,
	M, M, M, A, A, N, N, V, V, V,
]

export const SCHEDULE_TEMPLATE_DEFINITIONS: ScheduleTemplateDefinition[] = [
	{
		id: '2-2',
		name: '2/2',
		description: 'Два рабочих дня, затем два выходных.',
		cycle: [D, D, V, V],
		category: 'popular',
		aliases: ['2/2', 'two-two', '2 on 2 off'],
		typicalDurationHours: 12,
		legacy: true,
	},
	{
		id: '1-1',
		name: '1/1',
		description: 'Рабочий день чередуется с выходным.',
		cycle: [D, V],
		category: 'popular',
		aliases: ['1/1', '12-36', '12/36', '12 on 36 off', 'alternate day'],
		typicalDurationHours: 12,
		legacy: true,
		notes: '12 on / 36 off uses the same civil-day cycle; listed as aliases.',
	},
	{
		id: '3-3',
		name: '3/3',
		description: 'Три рабочих дня, затем три выходных.',
		cycle: [D, D, D, V, V, V],
		category: 'fixed',
		aliases: ['3/3', '3 on 3 off'],
		typicalDurationHours: 12,
		legacy: true,
	},
	{
		id: '1-3',
		name: '1/3',
		description: 'Один рабочий день и три выходных.',
		cycle: [D, V, V, V],
		category: 'fixed',
		aliases: ['1/3', '1 on 3 off'],
		typicalDurationHours: 12,
		legacy: true,
	},
	{
		id: '5-2',
		name: '5/2',
		description: 'Пять рабочих дней и два выходных.',
		cycle: [D, D, D, D, D, V, V],
		category: 'weekly',
		aliases: ['5/2', 'weekday', 'Mon-Fri'],
		typicalDurationHours: 8,
		legacy: true,
	},
	{
		id: 'day-night-48',
		name: 'День → Ночь → 48',
		description: 'День, ночь, затем двое суток отдыха.',
		cycle: [D, N, V, V],
		category: 'rotating',
		aliases: ['day night 48', 'D-N-48'],
		typicalDurationHours: 12,
		legacy: true,
	},
	{
		id: '4-4',
		name: '4/4',
		description: 'Четыре рабочих дня, затем четыре выходных.',
		cycle: [D, D, D, D, V, V, V, V],
		category: 'fixed',
		aliases: ['4/4', '4 on 4 off', 'four on four off'],
		typicalDurationHours: 12,
	},
	{
		id: '7-7',
		name: '7/7',
		description: 'Семь рабочих дней, затем семь выходных.',
		cycle: [D, D, D, D, D, D, D, V, V, V, V, V, V, V],
		category: 'fixed',
		aliases: ['7/7', '7 on 7 off', 'week on week off'],
		typicalDurationHours: 12,
	},
	{
		id: '24-48',
		name: '24/48',
		description: 'Сутки через двое: 24 часа на смене, 48 часов отдыха.',
		cycle: [X, V, V],
		category: 'extended',
		aliases: ['24/48', '24 on 48 off', 'one on two off'],
		typicalDurationHours: 24,
	},
	{
		id: '24-72',
		name: '24/72',
		description: 'Сутки через трое: 24 часа на смене, 72 часа отдыха.',
		cycle: [X, V, V, V],
		category: 'extended',
		aliases: ['24/72', '24 on 72 off', 'one on three off'],
		typicalDurationHours: 24,
	},
	{
		id: 'pitman-223',
		name: 'Pitman 2-2-3',
		description:
			'Фиксированная дневная бригада: 2–2–3 за 14 дней (12 ч).',
		cycle: [...PITMAN_223_DAY_BLOCK],
		category: 'popular',
		aliases: ['pitman', '2-2-3', '2-3-2', 'pitman days'],
		typicalDurationHours: 12,
		notes: 'Fixed day tour. Night tour is pitman-223-night.',
	},
	{
		id: 'pitman-223-night',
		name: 'Pitman 2-2-3 (nights)',
		description:
			'Фиксированная ночная бригада: тот же ритм 2–2–3 за 14 дней.',
		cycle: [...PITMAN_223_NIGHT_BLOCK],
		category: 'rotating',
		aliases: ['pitman nights', '2-2-3 nights'],
		typicalDurationHours: 12,
	},
	{
		id: 'panama-223',
		name: 'Panama 2-2-3',
		description:
			'Ротация день/ночь: 14 дней дневного 2–2–3, затем 14 ночного.',
		cycle: [...PITMAN_223_DAY_BLOCK, ...PITMAN_223_NIGHT_BLOCK],
		category: 'rotating',
		aliases: ['panama', 'panama 2-2-3', 'rotating 2-2-3'],
		typicalDurationHours: 12,
		notes: 'Common every-two-weeks day/night swap (28-day crew cycle).',
	},
	{
		id: 'dupont',
		name: 'DuPont',
		description:
			'28-дневная ротация 12 ч с семью выходными подряд раз в цикл.',
		cycle: [...DUPONT_CYCLE],
		category: 'rotating',
		aliases: ['dupont schedule', 'du pont', '28-day dupont'],
		typicalDurationHours: 12,
		notes: 'Night-first classic. Day-first starts via cycle position.',
	},
	{
		id: 'continental-223',
		name: 'Continental 2-2-3',
		description:
			'8-часовая континентальная ротация утро 06–14 / день 14–22 / ночь 22–06 за 28 дней.',
		cycle: [...CONTINENTAL_223_CYCLE],
		category: 'rotating',
		aliases: ['continental', 'continental 2-2-3', 'continental rota'],
		typicalDurationHours: 8,
		notes:
			'Night is 22:00–06:00 for this template only; legacy night stays 20:00–08:00. Not interchangeable with Panama 12h 2-2-3.',
	},
	{
		id: '4-4-dn',
		name: '4/4 day–night',
		description:
			'Два дня, две ночи, затем четыре выходных (ротация день/ночь).',
		cycle: [D, D, N, N, V, V, V, V],
		category: 'rotating',
		aliases: [
			'4 on 4 off rotating',
			'DDNN',
			'day night off rotating',
			'2 days 2 nights 4 off',
		],
		typicalDurationHours: 12,
	},
]

const BY_ID = new Map(
	SCHEDULE_TEMPLATE_DEFINITIONS.map((item) => [item.id, item]),
)

export function getScheduleTemplateDefinition (
	id: string,
): ScheduleTemplateDefinition | undefined {
	return BY_ID.get(id)
}

export function requireScheduleTemplateDefinition (
	id: string,
): ScheduleTemplateDefinition {
	const found = getScheduleTemplateDefinition(id)
	if (!found) {
		throw new Error(`Unknown schedule template: ${id}`)
	}
	return found
}

/** Category display order for the preset picker. */
export const SCHEDULE_TEMPLATE_CATEGORY_ORDER: ScheduleTemplateCategory[] = [
	'popular',
	'fixed',
	'rotating',
	'extended',
	'weekly',
]

export function listTemplatesByCategory (
	category: ScheduleTemplateCategory,
): ScheduleTemplateDefinition[] {
	return SCHEDULE_TEMPLATE_DEFINITIONS.filter(
		(item) => item.category === category,
	)
}
