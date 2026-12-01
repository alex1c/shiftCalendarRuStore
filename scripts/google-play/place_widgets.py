#!/usr/bin/env python3
"""Place Shift Calendar QA widgets on Pixel / Nexus launcher.

Opens the widget picker (RU/EN), expands the QA app row, and long-press-drags
Today / Upcoming / Month previews onto the home screen. Widget size cards are
stacked vertically under the expanded app row (not only a horizontal carousel).
"""

from __future__ import annotations

import argparse
import subprocess
import time
from pathlib import Path

import uiautomator2 as u2

PKG = 'com.calculatorplatform.shiftcalendar.qa'
SERIAL_DEFAULT = 'emulator-5554'
OUT = Path('release-artifacts/google-play/raw/_emu')
APP_NAMES = (
	'Мой график смен QA',
	'Shift Calendar QA',
	'Мой график смен',
)
VARIANT_LABELS = (
	('today', 'Shift — Today'),
	('upcoming', 'Shift — Upcoming'),
	('month', 'Shift — Month'),
)


def dump(d: u2.Device, name: str) -> None:
	OUT.mkdir(parents=True, exist_ok=True)
	path = OUT / f'widget-{name}.png'
	d.screenshot(str(path))
	print(f'  shot {path}')


def open_browse(d: u2.Device) -> None:
	d.press('home')
	time.sleep(0.5)
	d.press('back')
	time.sleep(0.3)
	d.press('home')
	time.sleep(0.6)
	# Long-press empty area below the search/date chrome.
	d.long_click(540, 1450, 1.2)
	time.sleep(1.2)
	for label in ('Виджеты', 'Widgets'):
		if d(text=label).exists(timeout=1.5):
			d(text=label).click()
			time.sleep(1.3)
			break
	for label in ('Обзор', 'Browse'):
		if d(text=label).exists(timeout=1.0):
			d(text=label).click()
			time.sleep(1.0)
			break


def find_and_expand_app(d: u2.Device) -> bool:
	for _ in range(3):
		d.swipe(540, 600, 540, 1500, 0.15)
		time.sleep(0.25)
	for _ in range(25):
		for name in APP_NAMES:
			node = d(text=name)
			if node.exists(timeout=0.25):
				b = node.info['bounds']
				d.click((b['left'] + b['right']) // 2, (b['top'] + b['bottom']) // 2)
				time.sleep(1.4)
				# Pull expanded section upward so previews are visible.
				d.swipe(540, 1450, 540, 750, 0.25)
				time.sleep(0.5)
				return True
		d.swipe(540, 1400, 540, 550, 0.2)
		time.sleep(0.35)
	return False


def scroll_to_label(d: u2.Device, label: str) -> bool:
	for _ in range(12):
		if d(text=label).exists(timeout=0.35):
			return True
		d.swipe(540, 1600, 540, 1000, 0.25)
		time.sleep(0.4)
	return d(text=label).exists(timeout=0.4)


def dismiss_configure(d: u2.Device) -> None:
	for label in (
		'Done', 'Готово', 'Save', 'Сохранить', 'OK', 'Got it', 'ПОНЯТНО',
		'Create', 'Создать', 'Apply', 'Применить',
	):
		if d(text=label).exists(timeout=0.6):
			d(text=label).click()
			time.sleep(0.9)
			return
	cur = d.app_current() or {}
	if 'WidgetConfigure' in (cur.get('activity') or ''):
		d.press('back')
		time.sleep(0.6)


def place_near_label(d: u2.Device, label: str, tag: str, drop_x: int, drop_y: int) -> None:
	"""Long-press the preview card above the variant title and drop onto home."""
	info = d(text=label).info
	b = info['bounds']
	sx = (b['left'] + b['right']) // 2
	sy = max(400, b['top'] - 220)
	print(f'  drag {tag} from ({sx},{sy}) → ({drop_x},{drop_y})')
	dump(d, f'preview-{tag}')
	d.touch.down(sx, sy)
	time.sleep(1.0)
	for y in range(sy, 350, -70):
		d.touch.move(drop_x, y)
		time.sleep(0.04)
	d.touch.move(drop_x, drop_y)
	time.sleep(0.25)
	d.touch.up(drop_x, drop_y)
	time.sleep(1.5)
	dump(d, f'after-drop-{tag}')
	dismiss_configure(d)
	d.press('home')
	time.sleep(0.9)
	dump(d, f'home-{tag}')


def bound_widgets(serial: str) -> list[str]:
	out = subprocess.check_output(
		['adb', '-s', serial, 'shell', 'dumpsys', 'appwidget'],
		text=True,
		encoding='utf-8',
		errors='ignore',
	)
	bound = []
	for line in out.splitlines():
		if 'provider=' in line and 'shiftcalendarwidget' in line:
			bound.append(line.strip())
			print(f'  bound: {line.strip()}')
	return bound


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument('--serial', default=SERIAL_DEFAULT)
	args = parser.parse_args()

	d = u2.connect(args.serial)
	d.shell('cmd uimode night no')
	d.shell('wm density 320')
	d.shell('wm size 1080x1920')

	d.app_start(PKG)
	time.sleep(3.0)
	d.press('home')
	time.sleep(0.8)

	drops = {
		'today': (300, 520),
		'upcoming': (300, 700),
		'month': (700, 1100),
	}
	for tag, label in VARIANT_LABELS:
		open_browse(d)
		if not find_and_expand_app(d):
			print(f'ERR: app not found for {tag}')
			return 1
		if not scroll_to_label(d, label):
			print(f'WARN: label {label} not found; skipping {tag}')
			d.press('home')
			continue
		dx, dy = drops[tag]
		place_near_label(d, label, tag, dx, dy)

	d.press('home')
	time.sleep(1.0)
	dump(d, 'home-final')
	bound = bound_widgets(args.serial)
	marker = OUT / 'widgets-placed.flag'
	marker.parent.mkdir(parents=True, exist_ok=True)
	marker.write_text(f'bound={len(bound)}\n', encoding='utf-8')
	print(f'Bound shift widgets: {len(bound)}')
	return 0 if len(bound) >= 1 else 2


if __name__ == '__main__':
	raise SystemExit(main())
