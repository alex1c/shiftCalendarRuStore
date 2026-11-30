import type { NavigatorScreenParams } from '@react-navigation/native'

export type CustomShiftEditorParams = {
	intent: 'create-and-add' | 'create-and-replace' | 'edit'
	shiftTypeId?: string
	cycleIndex?: number
}

export type OnboardingStackParamList = {
	ProfileName: undefined
	PresetSelect: undefined
	CustomBuilder: undefined
	CustomShiftEditor: CustomShiftEditorParams
	CycleItem: { index: number }
	StartDate: { presetId?: string }
	Confirm: {
		presetId?: string
		startDate: string
		/** Which template cycle day lands on startDate (default 0). */
		cycleStartIndex?: number
	}
}

export type MoreStackParamList = {
	MoreHome: undefined
	MySchedules: undefined
	MySchedule: undefined
	CompareSchedules: undefined
	Salary: undefined
	SalarySettings: undefined
	Notifications: undefined
	Backup: undefined
	Learning: undefined
	Privacy: undefined
	About: undefined
	LanguageSettings: undefined
}

export type CalendarStackParamList = {
	CalendarHome: { focusDate?: string } | undefined
	EditDay: { date: string }
	ShareExport: {
		year: number
		month: number
		combined?: boolean
		peerId?: string | null
		profileId?: string | null
	}
}

export type MainTabParamList = {
	Calendar: NavigatorScreenParams<CalendarStackParamList> | undefined
	Today: undefined
	Stats: undefined
	More: NavigatorScreenParams<MoreStackParamList> | undefined
}

export type RootStackParamList = {
	Onboarding: undefined
	Main: undefined
	AddProfile: undefined
}
