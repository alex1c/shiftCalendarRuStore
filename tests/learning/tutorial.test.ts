/**
 * Tutorial catalogue structure and copy contracts for release polish.
 */

import {
	REQUIRED_TUTORIAL_IDS,
	TUTORIAL_SECTION_DEFS,
	TUTORIAL_SECTIONS,
	getTutorialSectionById,
	resolveTutorialSections,
} from '@/src/learning/tutorialSections'
import { assertCatalogCompleteness } from '@/src/i18n'

describe('tutorial sections', () => {
	it('contains every required section id in order', () => {
		expect(TUTORIAL_SECTION_DEFS.map((section) => section.id)).toEqual([
			...REQUIRED_TUTORIAL_IDS,
		])
		expect(TUTORIAL_SECTIONS.map((section) => section.id)).toEqual([
			...REQUIRED_TUTORIAL_IDS,
		])
	})

	it('resolves Russian titles used in product acceptance', () => {
		expect(getTutorialSectionById('family_schedules')?.title).toBe(
			'Графики семьи',
		)
		expect(getTutorialSectionById('combined_calendar')?.title).toBe(
			'Совместный календарь',
		)
		expect(getTutorialSectionById('share_schedule')?.title).toBe(
			'Поделиться графиком',
		)
	})

	it('documents family schedule route through More → Мои графики', () => {
		const section = getTutorialSectionById('family_schedules')
		expect(section?.routes?.join(' → ')).toContain('Мои графики')
		expect(section?.routes?.join(' → ')).toContain('Добавить график')
		expect(section?.paragraphs.join(' ')).toMatch(/устройств/i)
	})

	it('requires a second profile before combined calendar', () => {
		const section = getTutorialSectionById('combined_calendar')
		expect(section?.paragraphs.join(' ')).toMatch(/второй график/i)
		expect(section?.routes?.some((route) =>
			route.includes('Совместный'),
		)).toBe(true)
	})

	it('explains share exports the selected month', () => {
		const section = getTutorialSectionById('share_schedule')
		const text = section?.paragraphs.join(' ') ?? ''
		expect(text).toMatch(/выбранный месяц/i)
		expect(text).toMatch(/PDF/i)
		expect(text).not.toMatch(/image export|картинк/i)
	})

	it('keeps salary disclaimer and avoids employer payslip claims', () => {
		const section = getTutorialSectionById('salary')
		const text = section?.paragraphs.join(' ') ?? ''
		expect(text).toMatch(/ориентировочный/i)
		expect(text).toMatch(/не является расчётным листком/i)
	})

	it('localizes English without dropping section count', () => {
		const en = resolveTutorialSections('en')
		expect(en).toHaveLength(REQUIRED_TUTORIAL_IDS.length)
		expect(en[0]?.title.toLowerCase()).toContain('schedule')
	})

	it('keeps learning keys complete across catalogs', () => {
		expect(assertCatalogCompleteness().ok).toBe(true)
	})

	it('does not embed user-specific or sensitive fields', () => {
		const blob = JSON.stringify(TUTORIAL_SECTION_DEFS)
		expect(blob).not.toMatch(/profileId|override|effective day|storage/i)
		expect(blob).not.toMatch(/combined view/i)
	})
})
