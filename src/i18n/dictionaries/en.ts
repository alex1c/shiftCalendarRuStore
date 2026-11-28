import type { MessageCatalog } from './ru'

/**
 * English message catalog.
 * Uses everyday shift-worker terminology; keys mirror the Russian baseline.
 * Salary copy is always framed as an estimate, never as payroll.
 */
export const en: MessageCatalog = {
	// Tabs
	'tabs.calendar': 'Calendar',
	'tabs.today': 'Today',
	'tabs.stats': 'Stats',
	'tabs.more': 'More',

	// Common
	'common.back': 'Back',
	'common.cancel': 'Cancel',
	'common.save': 'Save',
	'common.delete': 'Delete',
	'common.edit': 'Edit',
	'common.close': 'Close',
	'common.done': 'Done',
	'common.yes': 'Yes',
	'common.no': 'No',
	'common.loading': 'Loading…',
	'common.error': 'Error',
	'common.retry': 'Try again',
	'common.continue': 'Continue',
	'common.next': 'Next',
	'common.skip': 'Skip',
	'common.clear': 'Clear',
	'common.add': 'Add',
	'common.create': 'Create',
	'common.share': 'Share',
	'common.today': 'Today',
	'common.version': 'Version {version}',
	'common.ok': 'Got it',
	'common.openSettings': 'Open settings',

	// Language / preferences
	'language.title': 'Language',
	'language.system': 'System default',
	'language.section': 'App language',
	'language.help':
		'The app language does not affect your ad region or consent choices.',
	'weekStart.title': 'First day of the week',
	'weekStart.locale': 'Match region',
	'weekStart.monday': 'Monday',
	'weekStart.sunday': 'Sunday',
	'weekStart.help':
		'Only changes how the grid is displayed. Your shift rotation does not move.',
	'currency.title': 'Estimate currency',
	'currency.help':
		'Display and input only. Exchange rates are not applied and amounts are not converted.',
	'currency.disclaimer':
		'The earnings estimate is not a payroll calculation or an accounting document.',

	'currency.changeConfirmTitle': 'Change currency?',
	'currency.changeConfirmBody': 'Pay amounts are not converted. The same numbers will be shown as {code}.',
	// More menu
	'more.title': 'More',
	'more.profiles': 'My schedules',
	'more.mySchedule': 'My schedule',
	'more.salary': 'Pay & earnings',
	'more.notifications': 'Notifications',
	'more.backup': 'Backup',
	'more.learning': 'Tutorial',
	'more.privacy': 'Privacy',
	'more.about': 'About',
	'more.language': 'Language & format',

	// Calendar
	'calendar.share': 'Share',
	'calendar.today': 'Today',
	'calendar.nextShift': 'Next shift: {when}',
	'calendar.monthSummary': '{shifts} • {hours} • {daysOff}',
	'calendar.shareTitle': 'Share your schedule',
	'calendar.shareFormat': 'Choose a format',
	'calendar.sharePdf': 'PDF',
	'calendar.shareImage': 'Image',
	'calendar.empty': 'Add a schedule to see your shifts.',

	// Today
	'today.title': 'Today',
	'today.dayOff': 'Today is your day off',
	'today.prefix': 'Today: {name}',
	'today.next': 'Next shift',
	'today.hours': 'Hours',
	'today.note': 'Note',

	// Stats
	'stats.title': 'Stats',
	'stats.period.week': 'Week',
	'stats.period.month': 'Month',
	'stats.period.quarter': 'Quarter',
	'stats.period.year': 'Year',
	'stats.workDays': 'Work days',
	'stats.daysOff': 'Days off',
	'stats.hours': 'Hours',
	'stats.nightShifts': 'Night shifts',
	'stats.overtime': 'Overtime',
	'stats.extraShifts': 'Extra shifts',
	'stats.empty': 'No data for this period.',

	// Profiles
	'profiles.title': 'My schedules',
	'profiles.add': 'Add schedule',
	'profiles.rename': 'Rename',
	'profiles.delete': 'Delete schedule',
	'profiles.deleteConfirmTitle': 'Delete this schedule?',
	'profiles.deleteConfirmBody':
		'The schedule and its day changes will be removed from this device.',
	'profiles.active': 'Active',
	'profiles.empty': 'You only have one main schedule for now.',
	'profiles.namePlaceholder': 'Schedule name',
	'profiles.limit': 'You have reached the schedule limit.',

	// My schedule
	'mySchedule.title': 'My schedule',
	'mySchedule.cycle': 'Rotation',
	'mySchedule.startDate': 'Rotation start',
	'mySchedule.editCycle': 'Edit rotation',
	'mySchedule.rebuild': 'Rebuild',

	// Edit day
	'editDay.title': 'Day',
	'editDay.type': 'Day type',
	'editDay.note': 'Note',
	'editDay.notePlaceholder': 'Optional',
	'editDay.save': 'Save day',
	'editDay.clearOverride': 'Reset to rotation',
	'editDay.overtime': 'Overtime (min)',
	'editDay.customName': 'Name',
	'editDay.times': 'Time',
	'editDay.break': 'Break (min)',

	// Override types
	'override.work': 'Work day',
	'override.off': 'Day off',
	'override.vacation': 'Vacation',
	'override.sick': 'Sick leave',
	'override.dayOff': 'Time off',
	'override.extraShift': 'Extra shift',
	'override.overtime': 'Overtime',
	'override.custom': 'Custom day',

	// Shift kinds / defaults (display only; IDs stay language-neutral)
	'shift.day': 'Day',
	'shift.night': 'Night',
	'shift.off': 'Off',
	'shift.dayShort': 'D',
	'shift.nightShort': 'N',
	'shift.offShort': 'O',
	'shift.dayTitle': 'Day shift',
	'shift.nightTitle': 'Night shift',
	'shift.evening': 'Evening',
	'shift.morning': 'Morning',
	'shift.custom': 'Custom shift',

	// Presets
	'preset.2-2.desc': 'Two days on, then two days off.',
	'preset.1-1.desc': 'One day on, one day off, repeating.',
	'preset.3-3.desc': 'Three days on, then three days off.',
	'preset.1-3.desc': 'One day on, then three days off.',
	'preset.5-2.desc': 'Five days on, then two days off.',
	'preset.day-night-48.name': 'Day → Night → 48 off',
	'preset.day-night-48.desc': 'A day shift, a night shift, then 48 hours of rest.',
	'preset.custom': 'Custom rotation',
	'preset.howYouWork': 'How do you work?',
	'preset.choose': 'Pick your work schedule. You can change it any time.',

	// Onboarding
	'onboarding.profileName.title': 'Schedule name',
	'onboarding.profileName.help': 'For example: “Me” or “Partner”.',
	'onboarding.profileName.placeholder': 'Me',
	'onboarding.startDate.title': 'Rotation start',
	'onboarding.startDate.help':
		'Pick the day that matches the first step of your chosen rotation.',
	'onboarding.startDate.hint':
		'For {cycle}, pick the day that matches “{first}”.',
	'onboarding.startDate.hint22':
		'For {cycle}, pick the first day of your first day shift.',
	'onboarding.startDate.change': 'Change date',
	'onboarding.confirm.title': 'Confirm',
	'onboarding.confirm.schedule': 'Your schedule',
	'onboarding.confirm.start': 'Rotation starts: {date}',
	'onboarding.confirm.create': 'Create calendar',
	'onboarding.done.title': 'All set',
	'onboarding.done.body':
		'You can find more features any time under More → Tutorial.',
	'onboarding.custom.title': 'Custom rotation',
	'onboarding.custom.add': 'Add step',
	'onboarding.custom.editor': 'Shift',
	'onboarding.cycleItem.title': 'Rotation step',

	// Cycle item editor
	'onboarding.cycleItem.missing': 'This shift was already removed.',
	'onboarding.cycleItem.back': 'Back',
	'onboarding.cycleItem.step': 'Shift {index}',
	'onboarding.cycleItem.noHours': 'No working hours',
	'onboarding.cycleItem.replaceWith': 'Replace with',
	'onboarding.cycleItem.day': 'Day',
	'onboarding.cycleItem.night': 'Night',
	'onboarding.cycleItem.off': 'Day off',
	'onboarding.cycleItem.custom': 'Custom shift',
	'onboarding.cycleItem.editParams': 'Edit details',
	'onboarding.cycleItem.delete': 'Remove step',

	// Salary
	'salary.title': 'Pay & earnings',
	'salary.settings': 'Pay settings',
	'salary.estimate': 'Estimated earnings',
	'salary.enabled': 'Show estimate',
	'salary.mode.hourly': 'Hourly',
	'salary.mode.shift': 'Per shift',
	'salary.hourlyRate': 'Hourly rate',
	'salary.shiftRate': 'Rate per shift',
	'salary.nightBonus': 'Night differential',
	'salary.nightBonusPercent': 'Night differential (%)',
	'salary.overtime': 'Overtime',
	'salary.overtimeMultiplier': 'Overtime multiplier',
	'salary.overtimeHourly': 'Overtime hourly rate',
	'salary.extraShiftMultiplier': 'Extra shift multiplier',
	'salary.regular': 'Regular shifts',
	'salary.night': 'Night differential pay',
	'salary.overtimePay': 'Overtime',
	'salary.extra': 'Extra shifts',
	'salary.total': 'Total (estimate)',
	'salary.empty': 'Turn on pay in settings to see an estimate.',
	'salary.save': 'Save settings',

	// Money validation
	'money.error.empty': 'Enter an amount.',
	'money.error.invalid': 'Invalid amount.',
	'money.error.negative': 'The amount cannot be negative.',
	'money.error.tooLarge': 'The amount is too large.',
	'money.error.percent': 'Enter a percentage.',
	'money.error.multiplier': 'The multiplier must be between 1 and 5.',

	// Notifications
	'notifications.title': 'Notifications',
	'notifications.enable': 'Shift reminders',
	'notifications.offsets': 'Remind me before',
	'notifications.offset.24h': '24 hours before',
	'notifications.offset.12h': '12 hours before',
	'notifications.offset.2h': '2 hours before',
	'notifications.offset.1h': '1 hour before',
	'notifications.permission': 'Notification permission',
	'notifications.permissionDenied':
		'Allow notifications in your system settings.',
	'notifications.channelName': 'Shift reminders',
	'notifications.channelDesc': 'Local reminders before your shift starts.',
	'notifications.reminderTitle': 'Shift {when}',
	'notifications.reminderBody': '{shift} · starts at {time}',
	'notifications.upcoming': 'Upcoming',
	'notifications.empty': 'No upcoming work shifts to remind you about.',
	'notifications.save': 'Save',

	// Backup
	'backup.title': 'Backup',
	'backup.export': 'Export',
	'backup.import': 'Import',
	'backup.exportDone': 'Backup saved.',
	'backup.importDone': 'Data restored.',
	'backup.importConfirmTitle': 'Replace local data?',
	'backup.importConfirmBody':
		'Your current schedules and settings on this device will be replaced with the data from the file.',
	'backup.error': 'The backup operation failed.',
	'backup.help':
		'The backup file does not depend on the app language and can be moved between devices.',

	// Learning / about
	'learning.title': 'Tutorial',

	// Learning tutorial body
	'learning.lead': 'A short guide to the main features. Open it anytime — your schedule data is never changed from here.',
	'learning.pathLabel': 'Path: {path}',
	'learning.section.your_schedule.title': 'Your schedule',
	'learning.section.your_schedule.p1': 'Pick a ready-made schedule or create your own shift cycle. Set a start date — the app calculates the calendar forward and back automatically.',
	'learning.section.your_schedule.p2': 'The cycle repeats forever: you do not need to enter each month by hand.',
	'learning.section.your_schedule.b1': 'Presets: 2/2, 3/3, 5/2, Day → Night → 48',
	'learning.section.your_schedule.b2': 'Or a custom cycle for your job',
	'learning.section.calendar.title': 'Calendar',
	'learning.section.calendar.p1': 'Each day shows the shift type: D — day, N — night, O — day off.',
	'learning.section.calendar.p2': 'Tap a day to see the shift, working hours and duration.',
	'learning.section.calendar.b1': 'Arrows change the month; Today jumps to the current date',
	'learning.section.calendar.b2': 'Below the grid: day card, next shift and month totals',
	'learning.section.edit_day.title': 'Edit a single day',
	'learning.section.edit_day.p1': 'Changing one day does not shift the main cycle.',
	'learning.section.edit_day.p2': '“Reset to schedule” removes the manual change and shows the cycle shift again.',
	'learning.section.edit_day.b1': 'Day, night, day off',
	'learning.section.edit_day.b2': 'Vacation, sick leave, time off',
	'learning.section.edit_day.b3': 'Extra shift, overtime, other',
	'learning.section.edit_day.b4': 'You can add a note',
	'learning.section.family_schedules.title': 'Family schedules',
	'learning.section.family_schedules.p1': 'Add a partner’s schedule, a relative, or a second job. Each schedule is stored separately with its own cycle and overrides.',
	'learning.section.family_schedules.p2': 'These are multiple schedules inside this app on this device. They do not sync to other phones.',
	'learning.section.family_schedules.b1': 'Example names: Me, Marina, Side job',
	'learning.section.combined_calendar.title': 'Combined calendar',
	'learning.section.combined_calendar.p1': 'Compare two schedules on one calendar and quickly find days when you are both free.',
	'learning.section.combined_calendar.p2': 'First add a second schedule. Then open combined mode in the calendar.',
	'learning.section.combined_calendar.p3': 'One date shows both shifts, a profile legend and shared days off. Manual day changes including vacation and extra shifts are included.',
	'learning.section.share_schedule.title': 'Share a schedule',
	'learning.section.share_schedule.p1': 'Open the month you need and tap Share. The app builds a PDF you can save or send with another app.',
	'learning.section.share_schedule.p2': 'The selected month is exported — not necessarily the current one. Manual changes are included.',
	'learning.section.share_schedule.p3': 'You can share another profile’s schedule. In Combined mode the PDF includes both schedules and shared days off.',
	'learning.section.today.title': 'Today',
	'learning.section.today.p1': 'Today shows the current shift, time left until start or end, the next shift and tomorrow.',
	'learning.section.today.p2': 'From here you can edit today or open it in the calendar.',
	'learning.section.statistics.title': 'Statistics',
	'learning.section.statistics.p1': 'Pick a period and see how many shifts and hours you have accumulated.',
	'learning.section.statistics.b1': 'Periods: 7 days, 30 days, 90 days, month, year, all',
	'learning.section.statistics.b2': 'Counts shifts, hours, day and night work, days off',
	'learning.section.statistics.b3': 'Separate: vacation, sick leave, extra shifts, overtime',
	'learning.section.salary.title': 'Pay estimate',
	'learning.section.salary.p1': 'Enter an hourly or per-shift rate, night premium, overtime and extra-shift pay.',
	'learning.section.salary.p2': 'The estimate is approximate and is not an employer payslip.',
	'learning.section.salary.p3': 'The app does not calculate vacation pay, sick pay or taxes.',
	'learning.section.notifications.title': 'Notifications',
	'learning.section.notifications.p1': 'Choose when to be reminded about a shift — up to two reminders.',
	'learning.section.notifications.p2': 'Reminders follow the primary schedule. Android must allow notifications for them to fire.',
	'learning.section.backup.title': 'Backup',
	'learning.section.backup.p1': 'Create a backup before changing phones or making major edits.',
	'learning.section.backup.p2': 'Schedules, manual changes, pay settings and notification settings are saved.',
	'learning.section.backup.p3': 'Restore replaces current data with the backup contents.',
	'learning.route.calendar': 'Calendar',
	'learning.route.pickDay': 'Pick a day',
	'learning.route.editDay': 'Edit day',
	'learning.route.more': 'More',
	'learning.route.mySchedules': 'My schedules',
	'learning.route.addSchedule': 'Add schedule',
	'learning.route.moreMySchedules': 'More → My schedules',
	'learning.route.calendarCombined': 'Calendar → Combined',
	'learning.route.targetMonth': 'Target month',
	'learning.route.share': 'Share',
	'learning.route.pdf': 'PDF',
	'learning.route.today': 'Today',
	'learning.route.statistics': 'Statistics',
	'learning.route.salary': 'Pay & salary',
	'learning.route.notifications': 'Notifications',
	'learning.route.backup': 'Backup',
	'about.title': 'About',
	'about.name': 'My Shift Calendar',
	'about.tagline': 'A shift calendar for rotating-shift work.',
	'about.developer': 'Developer',
	'about.privacy': 'Privacy policy',
	'about.store': 'App page',

	// Privacy (folded from privacy/strings.ts)
	'privacy.settingsTitle': 'Privacy',
	'privacy.consentTitle': 'Ads and analytics',
	'privacy.consentBody':
		'The shift calendar works offline without an account. The app is free. AppMetrica analytics is a separate, optional choice.',
	'privacy.monetizationNotice':
		'The app is free thanks to the ads it shows.',
	'privacy.adsLabel': 'Ad personalization (Yandex)',
	'privacy.adsHelp':
		'Allows data processing for more relevant ads where consent is required. Declining personalization does not always mean no ads at all — it depends on regional policy and SDK capabilities.',
	'privacy.analyticsLabel': 'App analytics (AppMetrica)',
	'privacy.analyticsHelp':
		'Technical events about feature usage. Pay data, notes, schedule names and your exact schedule are not sent.',
	'privacy.acceptAll': 'Allow both',
	'privacy.declineOptional': 'Decline optional',
	'privacy.continueWithAds': 'Continue',
	'privacy.saveChoices': 'Save choices',
	'privacy.policy': 'Privacy policy',
	'privacy.changeConsent': 'Change choices',
	'privacy.withdrawOptional': 'Withdraw optional processing',
	'privacy.contact': 'Data / deletion request',
	'privacy.clearLocalData': 'Clear local app data',
	'privacy.clearConfirmTitle': 'Clear local data?',
	'privacy.clearConfirmBody':
		'This removes schedules, profiles, pay settings, notifications and your saved consent choices on this device. Exported PDFs/backups and data held on Yandex servers are not deleted by this action.',
	'privacy.clearConfirmAction': 'Clear',
	'privacy.persistError': 'Could not save your choice. Please try again.',
	'privacy.vendorNote':
		'Turning off app analytics does not guarantee zero telemetry inside the Yandex advertising SDK.',
	'privacy.essentialWorks':
		'Core calendar features work without app analytics.',

	// PDF
	'pdf.title': 'Shift schedule',
	'pdf.legend': 'Legend',
	'pdf.legend.day': 'Day',
	'pdf.legend.night': 'Night',
	'pdf.legend.off': 'Day off',
	'pdf.legend.override': 'Day change',
	'pdf.stats': 'Summary',
	'pdf.salary': 'Estimated earnings',
	'pdf.footerDownload': 'Get the app',
	'pdf.shareSubject': 'My shift schedule',

	// PDF summary semantics
	'pdf.summary.workShifts': 'Shifts',
	'pdf.summary.workHours': 'Work hours',
	'pdf.summary.offDays': 'Days off',
	'pdf.summary.vacation': 'Vacation',
	'pdf.summary.sick': 'Sick leave',
	'pdf.summary.dayOff': 'Time off',
	'pdf.summary.extraShifts': 'Extra shifts',
	'pdf.summary.overtime': 'Overtime',
	'pdf.commonOff': 'Shared days off: {count}',
	'pdf.combinedHint': 'In each cell: first line — {primary}, second — {secondary}.',

	// Counts / plurals (templates with {count})
	'count.shifts.one': '{count} shift',
	'count.shifts.few': '{count} shifts',
	'count.shifts.many': '{count} shifts',
	'count.shifts.other': '{count} shifts',
	'count.hours.one': '{count} h',
	'count.hours.few': '{count} h',
	'count.hours.many': '{count} h',
	'count.hours.other': '{count} h',
	'count.daysOff.one': '{count} day off',
	'count.daysOff.few': '{count} days off',
	'count.daysOff.many': '{count} days off',
	'count.daysOff.other': '{count} days off',

	// A11y
	'a11y.previousMonth': 'Previous month',
	'a11y.nextMonth': 'Next month',
	'a11y.profileSwitcher': 'Schedule switcher',
	'a11y.openDay': 'Open day {date}',

	// ---------------------------------------------------------------
	// Screen wiring — copy used directly by UI screens and components
	// ---------------------------------------------------------------

	// Shared helpers
	'common.tomorrow': 'Tomorrow',
	'common.saving': 'Saving…',
	'common.wait': 'Please wait…',
	'common.reset': 'Reset',
	'common.createScheduleFirst': 'Create a schedule first',
	'duration.hours': '{hours} h',
	'duration.minutes': '{minutes} min',
	'duration.hoursMinutes': '{hours} h {minutes} min',
	'count.days.one': '{count} day',
	'count.days.few': '{count} days',
	'count.days.many': '{count} days',
	'count.days.other': '{count} days',

	// Calendar extras
	'calendar.noWorkShifts': 'No work shifts in the current cycle',
	'calendar.shareHintTitle': 'Share your schedule',
	'calendar.shareHintBody':
		'Open the month you need and tap “Share” to save or send a PDF.',
	'calendar.shareUnavailable': 'Could not open the share sheet',
	'calendar.pdfFailed': 'Could not create the PDF',
	'calendar.creatingPdf': 'Creating PDF…',
	'calendar.backToToday': 'Back to the current month',
	'calendar.sharePdfA11y': 'Share schedule as PDF',
	'calendar.scheduleOf': 'Schedule: {name}',
	'calendar.combined': 'Combined',
	'calendar.combinedA11y': 'Combined calendar',
	'calendar.commonDaysOff': 'Shared days off: {count}',

	// Day details
	'day.edit': 'Edit day',
	'day.restore': 'Restore from schedule',
	'day.worked': '{duration} worked',
	'day.breakLine': 'Break: {duration}',
	'day.overtimeLine': 'Overtime: {duration}',
	'day.overridden': 'Changed manually',
	'day.overriddenA11y': 'changed manually',

	// Short codes for one-day override types (calendar cells)
	'override.vacationShort': 'VAC',
	'override.sickShort': 'SICK',
	'override.dayOffShort': 'TO',
	'override.extraShiftShort': 'EX',
	'override.overtimeShort': 'OT',
	'override.customShort': 'CU',

	// Today extras
	'today.createSchedule': 'Create schedule',
	'today.openCalendar': 'Open in calendar',
	'today.editToday': 'Edit today',
	'today.vacation': 'Today — vacation',
	'today.sick': 'Today — sick leave',
	'today.leave': 'Today — time off',
	'today.extraShift': 'Today — extra shift',
	'today.completed': 'Today’s shift is finished',
	'today.now': 'Now — {name}',
	'today.countdownStart': 'Starts in: {duration}',
	'today.countdownEnd': 'Ends in: {duration}',

	// Stats extras
	'stats.period.days7': '7 days',
	'stats.period.days30': '30 days',
	'stats.period.days90': '90 days',
	'stats.period.all': 'All',
	'stats.forPeriod': 'This period',
	'stats.dayShifts': 'Day shifts',
	'stats.otherShifts': 'Other',
	'stats.estimatedEarnings': 'Estimated earnings',
	'stats.setupSalary': 'Set up pay estimate',
	'stats.salaryPrimaryOnly':
		'Pay estimates are available for the primary schedule',
	'stats.openCalendar': 'Open calendar',

	// About extras
	'about.description':
		'A work schedule calendar for shift workers. Your core schedule data is stored on this device. Third-party SDKs are used for analytics and ads — see the privacy policy for details.',
	'about.openDeveloperSite': 'Open developer website',
	'about.openPrivacy': 'Open privacy policy',
	'about.writeDeveloper': 'Email the developer',
	'about.otherApps': 'Our other apps',

	// Profiles extras
	'profiles.deleteTitle': 'Delete schedule “{name}”?',
	'profiles.deleteBody':
		'The shifts and day changes of this schedule will be deleted.',
	'profiles.primary': 'Primary',
	'profiles.todayLine': 'Today: {short} · {name}',
	'profiles.renameTitle': 'Schedule name',
	'profiles.fieldName': 'Name',

	// My schedule extras
	'mySchedule.schedule': 'Schedule',
	'mySchedule.type': 'Type',
	'mySchedule.customType': 'Custom schedule',
	'mySchedule.resetPrimary': 'Reset primary schedule',
	'mySchedule.resetTitle': 'Reset primary schedule?',
	'mySchedule.resetBody':
		'The primary schedule will be deleted. You can create it again.',
	'mySchedule.resetHint':
		'To reset the primary schedule, first delete the others in “My schedules”.',

	// Notifications extras
	'notifications.lead':
		'Reminders apply to the primary schedule: {name}',
	'notifications.permissionGranted': 'Notifications are on',
	'notifications.permissionPending':
		'Permission will be requested when you turn reminders on.',
	'notifications.when': 'When to remind',
	'notifications.maxTwo': 'You can pick up to two intervals.',
	'notifications.custom': 'Custom',
	'notifications.customAmount': 'Amount',
	'notifications.unit.minutes': 'minutes',
	'notifications.unit.hours': 'hours',
	'notifications.errorCustomRange':
		'Custom interval: from 15 minutes to 7 days.',
	'notifications.errorNone': 'Choose at least one reminder.',
	'notifications.errorSave': 'Could not save notification settings.',
	'notifications.reminderLine': 'Reminder: {when}',
	'notifications.reminderPast':
		'The reminder for this shift is already in the past.',
	'notifications.noUpcoming': 'No upcoming work shifts',
	'notifications.captionEnabled': 'Shift reminders are on',
	'notifications.captionOne': 'Reminder {offset} before shift is on',
	'notifications.captionTwo':
		'Reminders {first} and {second} before shift are on',

	// Backup extras
	'backup.lead':
		'Save your schedules, pay and notification settings to a JSON file on this device, or restore them from an earlier backup. No cloud is used.',
	'backup.createSection': 'Create',
	'backup.createHelp': 'You can save the file via the system Share menu.',
	'backup.create': 'Create backup',
	'backup.restoreSection': 'Restore',
	'backup.restoreHelp':
		'Choose a JSON file. Current data is replaced only after you confirm.',
	'backup.restoreFromFile': 'Restore from file',
	'backup.previewSection': 'File check',
	'backup.previewFrom': 'Backup from {date}',
	'backup.previewProfiles': 'Schedules: {count}',
	'backup.previewPrimary': 'Primary: {name}',
	'backup.previewSalary': 'Pay: {value}',
	'backup.previewNotifications': 'Notifications: {value}',
	'backup.valueConfigured': 'configured',
	'backup.valueNotConfigured': 'not configured',
	'backup.valueOn': 'on',
	'backup.valueOff': 'off',
	'backup.replaceWarning': 'Current data will be replaced.',
	'backup.restore': 'Restore',
	'backup.restoring': 'Restoring…',
	'backup.createFirst': 'Create at least one schedule first.',
	'backup.fileReady': 'File ready: {fileName}',
	'backup.createFailed': 'Could not create the backup.',
	'backup.restoredStatus': 'Data restored from backup.',
	'backup.restoreConfirmTitle': 'Restore data?',
	'backup.restoreConfirmBody':
		'Current data will be replaced. This cannot be undone.',
	'backup.error.not_backup': 'This file is not a backup of this app',
	'backup.error.unsupported_version':
		'This backup version is not supported',
	'backup.error.corrupt': 'The file is damaged',
	'backup.error.restore_failed': 'Could not restore the data',

	// Salary extras
	'salary.owner': 'Schedule: {name}',
	'salary.intro':
		'Choose how you are paid. The estimate is approximate and depends on the numbers you enter.',
	'salary.primaryOnly':
		'The pay estimate is calculated for the primary schedule only.',
	'salary.estimated': 'Estimated',
	'salary.basePay': 'Base pay',
	'salary.disclaimerPayslip':
		'This is an estimate, not an employer payslip.',
	'salary.disclaimerExclusions':
		'Paid leave, sick pay, taxes and other payments are not included.',
	'salary.disclaimerLeave': 'Vacation and sick pay are not included.',
	'salary.disableTitle': 'Turn off pay estimate?',
	'salary.disableBody':
		'Your rate is kept, but the estimated earnings are hidden.',
	'salary.disableAction': 'Turn off',
	'salary.resetTitle': 'Reset pay settings?',
	'salary.resetBody':
		'Your rate and bonuses will be deleted. The shift schedule is not changed.',
	'salary.method': 'Pay method',
	'salary.overtimeEnabled': 'Overtime pay',
	'salary.extraSection': 'Extra shift',
	'salary.disable': 'Turn off pay estimate',
	'salary.reset': 'Reset pay settings',
	'salary.preview.hourly': 'At {rate}/h a 12 h shift ≈ {amount}',
	'salary.preview.hourlyNight': 'Night 12 h ≈ {amount}',
	'salary.preview.shift': 'Shift ≈ {amount}',
	'salary.preview.shiftNight': 'Night shift ≈ {amount}',
	'money.error.rateZero': 'Enter a rate greater than zero.',
	'money.error.percentInvalid': 'Invalid percentage.',
	'money.error.percentTooLarge': 'Percentage is too large.',
	'money.error.multiplierInvalid': 'Invalid multiplier.',

	// Edit day extras
	'editDay.scheduleLine': 'Per schedule: {title}',
	'editDay.kind.base': 'Keep per schedule',
	'editDay.kind.extraShift': 'Extra shift',
	'editDay.kind.custom': 'Other',
	'editDay.startTime': 'Start time',
	'editDay.endTime': 'End time',
	'editDay.overtimeHours': 'Overtime hours',
	'editDay.overtimeMinutes': 'Overtime minutes',
	'editDay.customNamePlaceholder': 'Cover shift',
	'editDay.customShort': 'Short code',
	'editDay.customShortPlaceholder': 'CS',
	'editDay.nonWork': 'Non-working',
	'editDay.error.date': 'Invalid date.',
	'editDay.error.noteLength': 'The note must be at most {max} characters.',
	'editDay.error.overtimeRequired': 'Enter the overtime duration.',
	'editDay.error.overtimeMax': 'Overtime cannot exceed 24 hours.',
	'editDay.error.nameRequired': 'Enter a name.',
	'editDay.error.nameLength': 'The name must be at most {max} characters.',
	'editDay.error.shortRequired': 'Enter a short code.',
	'editDay.error.shortLength':
		'The short code must be {min}–{max} characters.',
	'editDay.error.timesRequired': 'Enter the start and end times.',
	'editDay.error.breakInvalid': 'Break must be a whole number of minutes.',

	// Onboarding extras
	'onboarding.profileName.question': 'Who is this schedule for?',
	'onboarding.profileName.examples':
		'For example: Partner, Side job, Second job.',
	'onboarding.profileName.fieldLabel': 'Name',
	'onboarding.profileName.examplePlaceholder': 'Partner',
	'onboarding.startDate.question': 'When does your cycle start?',
	'onboarding.startDate.hintDayNight':
		'For the {cycle} schedule, pick the first day of the day shift.',
	'onboarding.startDate.firstElement': 'the first item',
	'onboarding.combinedHint.title': 'Compare your schedules',
	'onboarding.combinedHint.body':
		'Open “Calendar” → “Combined” to see shifts side by side and find shared days off.',
	'onboarding.nav.newSchedule': 'New schedule',

	// Custom cycle builder
	'custom.title': 'Build your cycle',
	'custom.subtitle': 'Add shifts in the order they repeat.',
	'custom.cycleMeta': 'Cycle: {count} · max {max}',
	'custom.empty': 'Empty so far',
	'custom.addDay': '+ Day',
	'custom.addNight': '+ Night',
	'custom.addOff': '+ Day off',
	'custom.addCustom': '+ Custom shift',
	'custom.alertTitle': 'Cycle',
	'custom.shiftTitle': 'Custom shift',
	'custom.fieldName': 'Name',
	'custom.fieldShort': 'Short',
	'custom.startTime': 'Start time',
	'custom.endTime': 'End time',
	'custom.breakMinutes': 'Break, minutes',
	'custom.color': 'Color',
	'custom.namePlaceholder': 'Evening',
	'custom.shortPlaceholder': 'Ev',
'preset.customCard': 'Custom schedule',
	'preset.customCardBody': 'Build your own sequence of shifts.',
	// Custom builder leftovers
	'custom.noHours': 'No working hours',
	'custom.editStepA11y': 'Edit shift {index}, {name}',
	'custom.colorA11y': 'Color {token}',
	'custom.moveLeft': 'Move left',
	'custom.moveRight': 'Move right',
	'custom.duplicate': 'Copy',
	'custom.duplicateA11y': 'Duplicate',
	'custom.deleteItem': 'Delete',
	'custom.scheduleName': 'Schedule name',
	'custom.schedulePlaceholder': 'My schedule',
	'onboarding.cycleItem.deleteTitle': 'Remove this shift?',
	'onboarding.cycleItem.deleteBody': 'The step will be removed from the cycle.',

}
