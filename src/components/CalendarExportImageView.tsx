/**
 * Standalone calendar image composition for PNG capture.
 * Light document theme — no nav, ads, or system chrome.
 * Width targets ~1080 logical design units (scaled by capture).
 */

import { forwardRef } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import type { CalendarExportModel } from '@/src/domain'

/** Soft document palette — high-contrast ink, soft shift washes. */
const DOC = {
	bg: '#FFFDF8',
	ink: '#1C1916',
	muted: '#5C564C',
	border: '#D5CDBF',
	brand: '#3F6B58',
	day: { bg: '#F3E4C4', fg: '#6F5310' },
	night: { bg: '#D7E0EE', fg: '#2E4568' },
	off: { bg: '#E2E8E2', fg: '#3F5346' },
	mixed: { bg: '#E8E2D6', fg: '#1C1916' },
	other: { bg: '#E8E2D6', fg: '#1C1916' },
} as const

function kindColors (kind: CalendarExportModel['cells'][number]['kind']) {
	if (kind === 'day') return DOC.day
	if (kind === 'night') return DOC.night
	if (kind === 'off') return DOC.off
	if (kind === 'mixed') return DOC.mixed
	return DOC.other
}

export type CalendarExportImageViewProps = {
	model: CalendarExportModel
	brandLine: string
	siteLine: string
	/** Design width in density-independent pixels (~1080 target when captured). */
	width?: number
}

export const CalendarExportImageView = forwardRef<
	View,
	CalendarExportImageViewProps
>(function CalendarExportImageView (
	{ model, brandLine, siteLine, width = 1080 },
	ref,
) {
	const combined = model.mode === 'combined'
	const profileLine =
		combined && model.secondaryName
			? `${model.primaryName} + ${model.secondaryName}`
			: model.primaryName

	const weeks: CalendarExportModel['cells'][] = []
	for (let i = 0; i < model.cells.length; i += 7) {
		weeks.push(model.cells.slice(i, i + 7))
	}

	const cellSize = (width - 48) / 7

	return (
		<View
			ref={ref}
			collapsable={false}
			style={[styles.root, { width, backgroundColor: DOC.bg }]}
		>
			<Text style={styles.appTitle}>{model.appTitle}</Text>
			<Text style={styles.month}>{model.monthLabel}</Text>
			<Text style={styles.profile}>{profileLine}</Text>

			<View style={styles.weekdayRow}>
				{model.weekdayLabels.map((label) => (
					<Text
						key={label}
						style={[styles.weekday, { width: cellSize }]}
					>
						{label}
					</Text>
				))}
			</View>

			{weeks.map((row) => (
				<View key={row[0]?.date ?? 'row'} style={styles.gridRow}>
					{row.map((cell) => {
						if (!cell.inCurrentMonth) {
							return (
								<View
									key={cell.date}
									style={[
										styles.cell,
										{
											width: cellSize,
											height: cellSize * 0.92,
											opacity: 0.25,
										},
									]}
								/>
							)
						}
						const tint = kindColors(cell.kind)
						const shiftText = combined && cell.secondaryShortName
							? `${cell.primaryShortName}/${cell.secondaryShortName}`
							: cell.primaryShortName
						return (
							<View
								key={cell.date}
								style={[
									styles.cell,
									{
										width: cellSize,
										height: cellSize * 0.92,
										backgroundColor: tint.bg,
										borderColor: DOC.border,
									},
								]}
							>
								<Text style={[styles.dayNum, { color: DOC.ink }]}>
									{cell.day}
									{cell.isOverridden ? '*' : ''}
								</Text>
								<Text
									style={[styles.shift, { color: tint.fg }]}
									numberOfLines={2}
								>
									{shiftText}
								</Text>
							</View>
						)
					})}
				</View>
			))}

			<View style={styles.legend}>
				{model.legend.map((item) => (
					<Text key={item.shortName} style={styles.legendItem}>
						<Text style={styles.legendStrong}>{item.shortName}</Text>
						{` — ${item.label}`}
					</Text>
				))}
			</View>

			{model.summaryLines.length > 0 ? (
				<View style={styles.summary}>
					{model.summaryLines.map((line) => (
						<Text key={line.id} style={styles.summaryItem}>
							<Text style={styles.legendStrong}>{line.label}: </Text>
							{line.value}
						</Text>
					))}
				</View>
			) : null}

			{combined && model.commonOffCount > 0 ? (
				<Text style={styles.commonOff}>
					{model.commonOffLabel ?? 'Common days off'}
					{`: ${model.commonOffCount}`}
					{model.commonOffList ? ` (${model.commonOffList})` : ''}
				</Text>
			) : null}

			<Text style={styles.brand}>{brandLine}</Text>
			<Text style={styles.site}>{siteLine}</Text>
		</View>
	)
})

const styles = StyleSheet.create({
	root: {
		padding: 24,
		gap: 8,
	},
	appTitle: {
		fontSize: 18,
		fontWeight: '700',
		color: DOC.brand,
	},
	month: {
		fontSize: 28,
		fontWeight: '700',
		color: DOC.ink,
	},
	profile: {
		fontSize: 16,
		color: DOC.muted,
		marginBottom: 8,
	},
	weekdayRow: {
		flexDirection: 'row',
	},
	weekday: {
		textAlign: 'center',
		fontSize: 12,
		fontWeight: '600',
		color: DOC.muted,
		paddingVertical: 4,
	},
	gridRow: {
		flexDirection: 'row',
	},
	cell: {
		borderWidth: StyleSheet.hairlineWidth,
		padding: 4,
		justifyContent: 'flex-start',
	},
	dayNum: {
		fontSize: 12,
		fontWeight: '700',
	},
	shift: {
		fontSize: 11,
		fontWeight: '600',
		marginTop: 2,
	},
	legend: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 10,
		marginTop: 12,
	},
	legendItem: {
		fontSize: 12,
		color: DOC.muted,
	},
	legendStrong: {
		fontWeight: '700',
		color: DOC.ink,
	},
	summary: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 12,
		marginTop: 8,
	},
	summaryItem: {
		fontSize: 12,
		color: DOC.muted,
	},
	commonOff: {
		fontSize: 12,
		color: DOC.brand,
		marginTop: 4,
	},
	brand: {
		marginTop: 16,
		fontSize: 12,
		fontWeight: '600',
		color: DOC.brand,
	},
	site: {
		fontSize: 11,
		color: DOC.muted,
	},
})
