#!/usr/bin/env python3
"""Capture Google Play raw screenshots for all locales on Pixel_10 AVD.

Uses QA package only. Applies locale fixtures (language, profile names, currency)
without changing production app data or business logic.
"""

from __future__ import annotations

import argparse
import json
import re
import time
from pathlib import Path

import uiautomator2 as u2


PKG = 'com.calculatorplatform.shiftcalendar.qa'
ACTIVITY = f'{PKG}/com.calculatorplatform.shiftcalendar.MainActivity'
SERIAL_DEFAULT = 'emulator-5554'

SLOTS = [
	'01-calendar',
	'02-today',
	'03-compare',
	'04-widgets',
	'05-salary',
	'06-statistics',
	'07-patterns',
	'08-export',
]


def load_json(path: Path) -> dict:
	return json.loads(path.read_text(encoding='utf-8'))


def dismiss_tips(d: u2.Device, labels: dict[str, str]) -> None:
	for key in ('common.ok',):
		text = labels.get(key)
		if text and d(text=text).exists(timeout=0.8):
			d(text=text).click()
			time.sleep(0.4)
	# Fallback English/Russian tip buttons seen in QA.
	for text in ('Got it', 'ПОНЯТНО', 'OK', 'Close', 'Закрыть'):
		if d(text=text).exists(timeout=0.3):
			d(text=text).click()
			time.sleep(0.3)


def click_text(d: u2.Device, text: str, timeout: float = 3.0) -> bool:
	if not text:
		return False
	obj = d(text=text)
	if obj.exists(timeout=timeout):
		# Some RN TextViews report clickable=False; click center bounds anyway.
		try:
			info = obj.info
			b = info['bounds']
			d.click((b['left'] + b['right']) // 2, (b['top'] + b['bottom']) // 2)
		except Exception:  # noqa: BLE001
			obj.click()
		time.sleep(0.6)
		return True
	# HTML entity quirk in some dumps for &
	alt = text.replace('&', '&amp;')
	if alt != text and d(text=alt).exists(timeout=0.5):
		d(text=alt).click()
		time.sleep(0.6)
		return True
	# Partial match fallback for long labels.
	if d(textContains=text).exists(timeout=0.5):
		info = d(textContains=text).info
		b = info['bounds']
		d.click((b['left'] + b['right']) // 2, (b['top'] + b['bottom']) // 2)
		time.sleep(0.6)
		return True
	return False


def click_bottom_tab(d: u2.Device, label: str) -> bool:
	"""Click a bottom-nav tab by description/text, preferring the lowest match.

	Needed because Calendar screen also has a 'Today' jump button that would
	otherwise steal clicks from the Today tab.
	"""
	# Prefer content-description used by the tab bar ("…, Today").
	desc = d(descriptionContains=label)
	if desc.exists(timeout=1.0):
		# Pick the bottom-most match.
		count = desc.count
		best = None
		best_y = -1
		for i in range(count):
			info = desc[i].info
			b = info['bounds']
			cy = (b['top'] + b['bottom']) // 2
			if cy > best_y:
				best_y = cy
				best = ( (b['left'] + b['right']) // 2, cy )
		if best and best_y >= 1600:
			d.click(best[0], best[1])
			time.sleep(0.8)
			return True
	# Fallback: bottom-most plain text node.
	nodes = d(text=label)
	if nodes.exists(timeout=1.0):
		best = None
		best_y = -1
		for i in range(nodes.count):
			b = nodes[i].info['bounds']
			cy = (b['top'] + b['bottom']) // 2
			if cy > best_y:
				best_y = cy
				best = ((b['left'] + b['right']) // 2, cy)
		if best and best_y >= 1600:
			d.click(best[0], best[1])
			time.sleep(0.8)
			return True
	# Last resort: fixed Pixel 1080 tab centers.
	fallback = {
		'calendar': 135,
		'today': 405,
		'stats': 675,
		'more': 945,
	}
	key = None
	low = label.lower()
	for k in fallback:
		if k in low:
			key = k
			break
	# Also match localized labels via known English stems already handled above.
	if key:
		d.click(fallback[key], 1820)
		time.sleep(0.8)
		return True
	return False


def click_contains(d: u2.Device, fragment: str, timeout: float = 2.0) -> bool:
	obj = d(textContains=fragment)
	if obj.exists(timeout=timeout):
		obj.click()
		time.sleep(0.6)
		return True
	return False


def open_app(d: u2.Device) -> None:
	"""Bring QA app to a root tab screen (clear nested stacks)."""
	# Force-stop avoids stale pushed screens (Pay / Compare / Share) blocking tabs.
	d.app_stop(PKG)
	time.sleep(0.4)
	d.app_start(PKG)
	time.sleep(2.5)
	# Wait until the QA package is actually foreground. Never blind-press Back —
	# that previously dumped us onto the launcher (Google Lens / widgets).
	for _ in range(10):
		cur = d.app_current() or {}
		if cur.get('package') == PKG:
			break
		d.app_start(PKG)
		time.sleep(1.0)
	cur = d.app_current() or {}
	if cur.get('package') != PKG:
		raise RuntimeError(f'QA app failed to foreground: {cur}')
	dismiss_tips(d, {})


def ensure_display(d: u2.Device) -> None:
	# Light theme + approved AVD geometry (idempotent).
	d.shell('cmd uimode night no')
	d.shell('wm density 320')
	d.shell('wm size 1080x1920')
	d.shell('settings put system font_scale 1.0')


def set_language(
	d: u2.Device,
	all_labels: dict[str, dict[str, str]],
	language_label: str,
) -> None:
	"""Switch app language using whatever UI language is currently active."""
	open_app(d)
	# Prefer coordinate More tab — reliable across locales and ad layouts.
	d.click(945, 1820)
	time.sleep(1.4)
	lang_labels = {v['more.language'] for v in all_labels.values() if 'more.language' in v}
	clicked_lang = False
	# Try visible rows first; only then scroll the More list downward.
	for attempt in range(4):
		for text in list(lang_labels) + ['Язык и формат', 'Language & format']:
			node = d(text=text)
			if node.exists(timeout=0.5):
				info = node.info
				b = info['bounds']
				# Skip if the match is the bottom tab / off the menu card.
				if b['top'] < 200 or b['top'] > 1700:
					continue
				d.click((b['left'] + b['right']) // 2, (b['top'] + b['bottom']) // 2)
				clicked_lang = True
				time.sleep(1.0)
				break
		if clicked_lang:
			break
		# Reveal lower More rows (Language sits mid/lower on long menus).
		d.swipe(540, 1450, 540, 700, 0.25)
		time.sleep(0.45)
	if not clicked_lang:
		raise RuntimeError('Could not open Language & format')
	# Scroll language list if needed.
	for _ in range(4):
		if d(text=language_label).exists(timeout=0.8):
			break
		d.swipe(540, 1400, 540, 500, 0.2)
		time.sleep(0.4)
	if not click_text(d, language_label, timeout=4.0):
		raise RuntimeError(f'Language option not found: {language_label}')
	time.sleep(1.5)


def rename_profiles(
	d: u2.Device,
	labels: dict[str, str],
	primary: str,
	secondary: str,
) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.more'])
	time.sleep(0.6)
	if not click_text(d, labels['more.profiles'], timeout=3.0):
		print('  WARN: profiles screen not opened; skipping rename')
		return
	time.sleep(1.0)
	# Rename buttons: first = primary, second = secondary (locale-dependent label).
	rename_texts = [
		'Rename', 'Переименовать', 'Umbenennen', 'Cambiar nombre',
		'Renommer', 'Renomear', 'Rinomina', 'Zmień nazwę', 'Yeniden adlandır',
		'Ganti nama',
	]
	targets = [primary, secondary]
	for i, name in enumerate(targets):
		# Re-query each time — list re-renders after save.
		renames = None
		for t in rename_texts:
			nodes = d(text=t)
			if nodes.exists:
				renames = nodes
				break
		if not renames or renames.count <= i:
			print(f'  WARN: rename control #{i} missing')
			break
		info = renames[i].info
		b = info['bounds']
		d.click((b['left'] + b['right']) // 2, (b['top'] + b['bottom']) // 2)
		time.sleep(0.8)
		edit = d(className='android.widget.EditText')
		if edit.exists:
			edit.set_text(name)
			time.sleep(0.3)
		saved = False
		for save in (
			labels.get('common.save'), 'Save', 'Сохранить', 'Speichern',
			'Guardar', 'Enregistrer', 'Salvar', 'Salva', 'Zapisz', 'Kaydet',
			'Simpan', 'SAVE', 'СОХРАНИТЬ',
		):
			if save and d(text=save).exists(timeout=0.6):
				d(text=save).click()
				time.sleep(1.0)
				saved = True
				break
		if not saved:
			print(f'  WARN: could not save rename for {name}')


def set_currency_and_rate(
	d: u2.Device,
	labels: dict[str, str],
	currency: str,
	hourly_rate: str,
) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.more'])
	click_text(d, labels['more.language'])
	time.sleep(0.5)
	d.swipe(540, 1500, 540, 500, 0.25)
	time.sleep(0.5)
	if d(text=currency).exists(timeout=2.0):
		d(text=currency).click()
		time.sleep(0.8)
		for save in ('SAVE', 'Save', 'СОХРАНИТЬ', labels.get('common.save')):
			if save and d(text=save).exists(timeout=0.8):
				d(text=save).click()
				time.sleep(0.8)
				break
	# Pay settings rate
	open_app(d)
	click_bottom_tab(d, labels['tabs.more'])
	click_text(d, labels['more.salary'])
	time.sleep(1.0)
	settings = labels.get('salary.settings')
	if settings and d(text=settings).exists(timeout=1.0):
		d.swipe(540, 1400, 540, 700, 0.2)
		time.sleep(0.3)
		click_text(d, settings)
		time.sleep(1.0)
	edits = d(className='android.widget.EditText')
	if edits.count >= 1:
		edits[0].set_text(hourly_rate)
		time.sleep(0.2)
	for save in (labels.get('common.save'), 'Save', 'Сохранить'):
		if save and d(text=save).exists(timeout=0.8):
			d(text=save).click()
			time.sleep(1.0)
			break


def select_primary_profile(d: u2.Device, labels: dict[str, str], primary: str) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.calendar'])
	time.sleep(0.5)
	# Tap profile chip area then primary name.
	d.click(150, 200)
	time.sleep(0.8)
	if d(text=primary).exists(timeout=1.0):
		d(text=primary).click()
		time.sleep(0.8)
	# Close profile sheet only when the sheet title/list is still visible —
	# never blind-press Back (that exits to the launcher/widgets).
	sheet_markers = (
		primary,
		'Мои графики',
		'My schedules',
		'Meine Schichtpläne',
		'Mis horarios',
		'Mes plannings',
		'Основной',
		'Primary',
	)
	if any(d(text=m).exists(timeout=0.4) for m in sheet_markers):
		# Tap outside the sheet (month header area) to dismiss.
		d.click(540, 220)
		time.sleep(0.5)
	# Ensure we are still inside the QA app.
	if (d.app_current() or {}).get('package') != PKG:
		open_app(d)
		click_bottom_tab(d, labels['tabs.calendar'])
	dismiss_tips(d, labels)


def dismiss_blockers(d: u2.Device) -> None:
	"""Close QA interstitials and system ANR dialogs before a frame.

	Banner creatives stay on screen; compose crops them. A fullscreen
	interstitial (Download / Скачать) is not store-listing UI.
	"""
	for _ in range(3):
		if d(text='Подождать').exists(timeout=0.2) or d(text='Wait').exists(timeout=0.2):
			if d(text='Подождать').exists(timeout=0.2):
				d(text='Подождать').click()
			else:
				d(text='Wait').click()
			time.sleep(0.8)
			continue
		# Fullscreen demo interstitial, not the bottom banner.
		if d(text='Скачать').exists(timeout=0.2) or d(text='Download').exists(timeout=0.3):
			d.press('back')
			time.sleep(0.8)
			continue
		break


def shot(d: u2.Device, path: Path) -> None:
	dismiss_blockers(d)
	path.parent.mkdir(parents=True, exist_ok=True)
	d.screenshot(str(path))
	print(f'  captured {path}')


def capture_calendar(d: u2.Device, labels: dict[str, str], out: Path, primary: str) -> None:
	select_primary_profile(d, labels, primary)
	dismiss_tips(d, labels)
	shot(d, out)


def capture_today(d: u2.Device, labels: dict[str, str], out: Path) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.today'])
	dismiss_tips(d, labels)
	# Scroll lightly so upcoming list fills the frame without cutting cards.
	d.swipe(540, 1400, 540, 1000, 0.15)
	time.sleep(0.3)
	shot(d, out)


def capture_compare(
	d: u2.Device,
	labels: dict[str, str],
	out: Path,
	primary: str,
	secondary: str,
) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.more'])
	if not click_text(d, labels['more.compare'], timeout=3.0):
		# Calendar shortcut present on some builds.
		click_text(d, labels.get('calendar.compareSchedules', ''), timeout=2.0)
	time.sleep(1.2)
	# Select primary then secondary chips.
	xml = d.dump_hierarchy()
	chips = []
	for name in (primary, secondary):
		for m in re.finditer(
			rf'text="{re.escape(name)}"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',
			xml,
		):
			cx = (int(m.group(1)) + int(m.group(3))) // 2
			cy = (int(m.group(2)) + int(m.group(4))) // 2
			chips.append((name, cx, cy))
	# Expect first-row primary, second-row secondary.
	first = [c for c in chips if c[0] == primary]
	second = [c for c in chips if c[0] == secondary]
	if first:
		d.click(first[0][1], first[0][2])
		time.sleep(0.3)
	if len(second) >= 2:
		d.click(second[1][1], second[1][2])
		time.sleep(0.4)
	elif second:
		d.click(second[0][1], second[0][2])
		time.sleep(0.4)
	# Prioritize graphical month with common offs.
	d.swipe(540, 1550, 540, 450, 0.25)
	time.sleep(0.4)
	d.swipe(540, 1450, 540, 750, 0.2)
	time.sleep(0.3)
	dismiss_blockers(d)
	pkg = (d.app_current() or {}).get('package')
	if pkg != PKG or d(text='Войти').exists(timeout=0.2):
		# A store sign-in sheet is not listing UI. Return and reopen once.
		d.press('back')
		time.sleep(0.4)
		open_app(d)
		click_bottom_tab(d, labels['tabs.more'])
		click_text(d, labels['more.compare'], timeout=3.0)
		time.sleep(1.0)
		dismiss_blockers(d)
	shot(d, out)
	if d(text='Войти').exists(timeout=0.2):
		raise RuntimeError('compare frame still shows a store sign-in sheet')


def capture_widgets(d: u2.Device, out: Path) -> None:
	"""Capture home page that hosts Compact + Monthly widgets when available."""
	d.press('home')
	time.sleep(0.8)
	# Prefer the page that shows the month-grid widget (usually page 1).
	best = None
	best_score = -1
	for page in range(3):
		xml = d.dump_hierarchy()
		score = 0
		# Month title across locales + compact/monthly markers.
		if any(
			token in xml
			for token in (
				'December', 'Декабрь', 'Dezember', 'Décembre', 'Diciembre',
				'Dezembro', 'Dicembre', 'Grudzień', 'Aralık', 'Desember',
			)
		):
			score += 5
		if any(
			token in xml
			for token in (
				'Tomorrow', 'Завтра', 'Day ·', 'Today:', 'Heute:', 'Aujourd',
				'Hoy:', 'Oggi:', 'Bugün',
			)
		):
			score += 2
		if '08:00' in xml:
			score += 1
		if 'SmallShift' in xml or 'widget' in xml.lower():
			score += 1
		path = out.parent / f'_widgets-page-{page}.png'
		d.screenshot(str(path))
		if score > best_score:
			best_score = score
			best = path
		d.swipe(900, 900, 200, 900, 0.2)
		time.sleep(0.6)
	# Restore preferred page into out.
	if best and best.is_file():
		out.write_bytes(best.read_bytes())
		print(f'  captured {out} (score={best_score})')
	else:
		shot(d, out)


def capture_salary(d: u2.Device, labels: dict[str, str], out: Path) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.more'])
	click_text(d, labels['more.salary'])
	time.sleep(1.0)
	# Emphasize estimate + premiums (scroll past period chips when needed).
	d.swipe(540, 1200, 540, 800, 0.15)
	time.sleep(0.3)
	shot(d, out)


def capture_statistics(d: u2.Device, labels: dict[str, str], out: Path) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.stats'])
	dismiss_tips(d, labels)
	shot(d, out)


def capture_patterns(d: u2.Device, labels: dict[str, str], out: Path) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.more'])
	time.sleep(0.8)
	# Menu item can sit under the fold after long More lists.
	if not d(text=labels['more.mySchedule']).exists(timeout=1.0):
		d.swipe(540, 1400, 540, 900, 0.2)
		time.sleep(0.4)
	dismiss_blockers(d)
	d.swipe(540, 1400, 540, 700, 0.2)
	time.sleep(0.4)
	if not click_text(d, labels['more.mySchedule'], timeout=3.0):
		# Sibling row chevron: try known EN/RU alternates.
		for alt in (
			labels['more.mySchedule'],
			'My schedule',
			'Мой график',
			'Mein Schichtplan',
		):
			if click_text(d, alt, timeout=1.0):
				break
		else:
			raise RuntimeError(f"Could not open my schedule: {labels['more.mySchedule']}")
	time.sleep(1.0)
	# Show cycle / schedule details; scroll if needed.
	d.swipe(540, 1400, 540, 800, 0.2)
	time.sleep(0.3)
	shot(d, out)


def capture_export(d: u2.Device, labels: dict[str, str], out: Path) -> None:
	open_app(d)
	click_bottom_tab(d, labels['tabs.calendar'])
	dismiss_tips(d, labels)
	# Tap Share (avoid matching unrelated nodes).
	share = labels.get('calendar.share') or labels.get('common.share') or 'Share'
	if not click_text(d, share, timeout=2.0):
		click_contains(d, share[:4] if len(share) >= 4 else share)
	time.sleep(1.2)
	shot(d, out)
	# Dismiss sheet
	d.press('back')
	time.sleep(0.4)


def ensure_widgets_once(d: u2.Device) -> None:
	"""Skip if Compact/Monthly already bound; otherwise run place_widgets.py."""
	marker = Path('release-artifacts/google-play/raw/_emu/widgets-placed.flag')
	# Detect already-bound shift widgets via dumpsys.
	try:
		import subprocess
		serial = getattr(d, 'serial', SERIAL_DEFAULT) or SERIAL_DEFAULT
		out = subprocess.check_output(
			['adb', '-s', serial, 'shell', 'dumpsys', 'appwidget'],
			text=True,
			encoding='utf-8',
			errors='ignore',
		)
		# Count only host-bound widget lines (not the global providers table).
		bound_lines = [
			ln for ln in out.splitlines()
			if 'provider=' in ln and 'shiftcalendarwidget' in ln
		]
		bound = len(bound_lines)
		has_monthly = any('MonthlyShiftWidgetProvider' in ln for ln in bound_lines)
		if bound >= 2 and has_monthly:
			marker.parent.mkdir(parents=True, exist_ok=True)
			marker.write_text(f'prebound={bound} monthly={has_monthly}\n', encoding='utf-8')
			print(f'Widgets already bound ({bound}); skipping placement.')
			return
	except Exception as exc:  # noqa: BLE001 — best-effort probe
		print(f'Widget probe failed: {exc}')
	print('Attempting widget placement via place_widgets.py …')
	import subprocess
	serial = getattr(d, 'serial', SERIAL_DEFAULT) or SERIAL_DEFAULT
	subprocess.check_call(['python', 'scripts/google-play/place_widgets.py', '--serial', serial])


CURRENCY_MARKERS = {
	'RUB': '₽',
	'USD': '$',
	'EUR': '€',
	'BRL': 'R$',
	'PLN': 'zł',
	'TRY': '₺',
	'IDR': 'Rp',
}


def apply_play_fixture(d: u2.Device, locale: str, serial: str) -> None:
	"""Reset QA data via deep link and require a logcat proof line."""
	import subprocess
	d.app_stop(PKG)
	time.sleep(0.5)
	subprocess.run(
		['adb', '-s', serial, 'logcat', '-c'],
		check=False,
	)
	url = f'shiftcalendarqa://play-fixture?locale={locale}'
	d.shell(
		f'am start -W -a android.intent.action.VIEW -d "{url}" {PKG}',
	)
	deadline = time.time() + 40
	proof = ''
	while time.time() < deadline:
		out = subprocess.check_output(
			['adb', '-s', serial, 'logcat', '-d', '-s', 'ReactNativeJS:I'],
			text=True,
			encoding='utf-8',
			errors='ignore',
		)
		for line in out.splitlines():
			if 'PLAY_FIXTURE_OK' in line and f'"locale":"{locale}"' in line:
				proof = line
				break
		if proof:
			break
		time.sleep(0.8)
	if not proof:
		raise RuntimeError(f'Fixture proof missing for {locale}')
	print(f'  fixture {proof.strip()[-180:]}')


def assert_visible(d: u2.Device, token: str, what: str) -> None:
	xml = d.dump_hierarchy()
	if token not in xml:
		raise RuntimeError(f'{what} missing expected text {token!r}')


def assert_salary_currency(d: u2.Device, currency: str) -> None:
	dismiss_blockers(d)
	marker = CURRENCY_MARKERS[currency]
	xml = d.dump_hierarchy()
	if marker not in xml:
		raise RuntimeError(f'Salary screen missing currency marker {marker} ({currency})')


def capture_locale(
	d: u2.Device,
	locale: str,
	fixture: dict,
	labels: dict[str, str],
	all_labels: dict[str, dict[str, str]],
	raw_root: Path,
	slots: list[str],
	skip_locale_setup: bool = False,
	serial: str = SERIAL_DEFAULT,
) -> None:
	print(f'\n=== locale {locale} ===')
	if not skip_locale_setup:
		# Deterministic QA fixture — fail closed if currency/profile proof is absent.
		apply_play_fixture(d, locale, serial)
		time.sleep(1.5)

	out_dir = raw_root / locale
	out_dir.mkdir(parents=True, exist_ok=True)
	primary = fixture['primary']
	secondary = fixture['secondary']

	handlers = {
		'01-calendar': lambda: (
			capture_calendar(d, labels, out_dir / '01-calendar.png', primary),
			assert_visible(d, primary, 'calendar profile'),
		),
		'02-today': lambda: capture_today(d, labels, out_dir / '02-today.png'),
		'03-compare': lambda: capture_compare(
			d, labels, out_dir / '03-compare.png', primary, secondary,
		),
		'04-widgets': lambda: capture_widgets(d, out_dir / '04-widgets.png'),
		'05-salary': lambda: (
			capture_salary(d, labels, out_dir / '05-salary.png'),
			assert_salary_currency(d, fixture['currency']),
		),
		'06-statistics': lambda: capture_statistics(d, labels, out_dir / '06-statistics.png'),
		'07-patterns': lambda: capture_patterns(d, labels, out_dir / '07-patterns.png'),
		'08-export': lambda: capture_export(d, labels, out_dir / '08-export.png'),
	}
	failures: list[str] = []
	for slot in slots:
		try:
			handlers[slot]()
		except Exception as exc:  # noqa: BLE001 — continue batch; retry later
			failures.append(f'{locale}/{slot}: {exc}')
			print(f'  FAIL {locale}/{slot}: {exc}')
	if failures:
		fail_log = raw_root / '_emu' / 'slot-failures.log'
		fail_log.parent.mkdir(parents=True, exist_ok=True)
		with fail_log.open('a', encoding='utf-8') as fh:
			for line in failures:
				fh.write(line + '\n')
		print(f'  {len(failures)} slot failure(s) logged for {locale}')


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument('--serial', default=SERIAL_DEFAULT)
	parser.add_argument('--locale', action='append', dest='locales')
	parser.add_argument('--slot', action='append', dest='slots')
	parser.add_argument('--raw-root', type=Path, default=Path('release-artifacts/google-play/raw'))
	parser.add_argument(
		'--fixtures',
		type=Path,
		default=Path('scripts/google-play/locale-fixtures.json'),
	)
	parser.add_argument(
		'--labels',
		type=Path,
		default=Path('scripts/google-play/ui-labels.json'),
	)
	parser.add_argument('--skip-setup', action='store_true')
	parser.add_argument(
		'--skip-locale-setup',
		action='store_true',
		help='Skip language/profile/currency mutations (recapture only).',
	)
	args = parser.parse_args()

	fixtures = load_json(args.fixtures)['locales']
	all_labels = load_json(args.labels)
	locales = args.locales or list(fixtures.keys())
	slots = args.slots or SLOTS

	d = u2.connect(args.serial)
	ensure_display(d)
	if not args.skip_setup:
		ensure_widgets_once(d)

	locale_errors: list[str] = []
	for locale in locales:
		# Map pt-BR dictionary stem
		label_key = locale if locale in all_labels else locale.replace('-', '')
		if locale == 'pt-BR':
			label_key = 'pt-BR'
		labels = all_labels[label_key]
		try:
			capture_locale(
				d,
				locale,
				fixtures[locale],
				labels,
				all_labels,
				args.raw_root,
				slots,
				skip_locale_setup=args.skip_locale_setup,
				serial=args.serial,
			)
		except Exception as exc:  # noqa: BLE001 — continue remaining locales
			msg = f'{locale} setup/capture aborted: {exc}'
			print(f'FAIL {msg}')
			locale_errors.append(msg)
			fail_log = args.raw_root / '_emu' / 'slot-failures.log'
			fail_log.parent.mkdir(parents=True, exist_ok=True)
			fail_log.open('a', encoding='utf-8').write(msg + '\n')

	print('\nBatch capture finished.')
	if locale_errors:
		print(f'{len(locale_errors)} locale-level failure(s).')
		return 2
	return 0


if __name__ == '__main__':
	raise SystemExit(main())
