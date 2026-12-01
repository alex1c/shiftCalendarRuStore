#!/usr/bin/env python3
"""Build per-locale and overall contact sheets for Google Play screenshot QA."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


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


def find_font(size: int) -> ImageFont.ImageFont:
	for candidate in (
		r'C:\Windows\Fonts\segoeuib.ttf',
		r'C:\Windows\Fonts\arialbd.ttf',
		r'C:\Windows\Fonts\segoeui.ttf',
	):
		if Path(candidate).is_file():
			return ImageFont.truetype(candidate, size=size)
	return ImageFont.load_default()


def sheet_for_locale(locale: str, shot_dir: Path, out_path: Path) -> None:
	thumbs: list[tuple[str, Image.Image]] = []
	for slot in SLOTS:
		path = shot_dir / locale / f'{slot}.png'
		if not path.is_file():
			continue
		im = Image.open(path).convert('RGB')
		# Thumbnail keeping aspect for 1080x1920 → width 240
		tw = 240
		th = int(round(im.height * (tw / im.width)))
		thumbs.append((slot, im.resize((tw, th), Image.Resampling.LANCZOS)))
	if not thumbs:
		return

	cols = 4
	rows = (len(thumbs) + cols - 1) // cols
	pad = 16
	label_h = 28
	cell_w = tw + pad
	cell_h = th + label_h + pad
	header = 48
	W = pad + cols * cell_w
	H = header + pad + rows * cell_h
	canvas = Image.new('RGB', (W, H), (244, 247, 252))
	draw = ImageDraw.Draw(canvas)
	font = find_font(22)
	small = find_font(16)
	draw.text((pad, 12), f'{locale} — Google Play screenshots', font=font, fill=(16, 43, 80))

	for i, (slot, thumb) in enumerate(thumbs):
		r, c = divmod(i, cols)
		x = pad + c * cell_w
		y = header + pad + r * cell_h
		canvas.paste(thumb, (x, y))
		draw.text((x, y + th + 4), slot, font=small, fill=(8, 101, 245))

	out_path.parent.mkdir(parents=True, exist_ok=True)
	canvas.save(out_path, format='PNG', optimize=True)
	print(f'OK {out_path}')


def overall_index(locales: list[str], sheets_dir: Path, out_path: Path) -> None:
	"""Compose a simple index strip of locale contact-sheet thumbnails."""
	tiles: list[tuple[str, Image.Image]] = []
	for locale in locales:
		path = sheets_dir / f'{locale}.png'
		if not path.is_file():
			continue
		im = Image.open(path).convert('RGB')
		scale = 320 / im.width
		tiles.append((
			locale,
			im.resize((320, int(im.height * scale)), Image.Resampling.LANCZOS),
		))
	if not tiles:
		return
	pad = 20
	W = pad + sum(t.width for _, t in tiles) + pad * len(tiles)
	H = max(t.height for _, t in tiles) + 70
	canvas = Image.new('RGB', (W, H), (244, 247, 252))
	draw = ImageDraw.Draw(canvas)
	font = find_font(24)
	draw.text((pad, 12), 'Phase 7.2 — all locales contact index', font=font, fill=(16, 43, 80))
	x = pad
	small = find_font(18)
	for locale, tile in tiles:
		canvas.paste(tile, (x, 50))
		draw.text((x, 50 + tile.height + 4), locale, font=small, fill=(8, 101, 245))
		x += tile.width + pad
	out_path.parent.mkdir(parents=True, exist_ok=True)
	canvas.save(out_path, format='PNG', optimize=True)
	print(f'OK {out_path}')


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument(
		'--shots',
		type=Path,
		default=Path('release-artifacts/google-play/screenshots'),
	)
	parser.add_argument(
		'--out',
		type=Path,
		default=Path('release-artifacts/google-play/contact-sheets'),
	)
	parser.add_argument(
		'--captions',
		type=Path,
		default=Path('scripts/google-play/captions.json'),
	)
	args = parser.parse_args()
	locales = json.loads(args.captions.read_text(encoding='utf-8'))['meta']['locales']
	for locale in locales:
		sheet_for_locale(locale, args.shots, args.out / f'{locale}.png')
	overall_index(locales, args.out, args.out / 'INDEX.png')
	return 0


if __name__ == '__main__':
	raise SystemExit(main())
