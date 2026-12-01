#!/usr/bin/env python3
"""Prepare Google Play listing icon (512x512 full-square) from source art.

Rebuilds a continuous brand-blue background so Google Play can apply its own
corner mask. Removes black/transparent outside regions and softens residual
rounded-tile seams / ring-edge noise without stretching the calendar artwork.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageFilter


TARGET = 512
BLACK_LUMA_MAX = 18


def _luma(r: int, g: int, b: int) -> float:
	return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _is_near_black(pixel: tuple[int, int, int, int]) -> bool:
	r, g, b, a = pixel
	if a < 250:
		return True
	return _luma(r, g, b) <= BLACK_LUMA_MAX


def _dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
	return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def _sample_blues(img: Image.Image) -> tuple[tuple[int, int, int], tuple[int, int, int]]:
	"""Sample edge blue and slightly lighter center-ish blue for a soft wash."""
	w, h = img.size
	px = img.load()
	edge_samples: list[tuple[int, int, int]] = []

	# Walk inward from mid-edges until leaving black outside.
	for x in range(w):
		if not _is_near_black(px[x, h // 2]):
			r, g, b, _ = px[min(w - 1, x + 8), h // 2]
			edge_samples.append((r, g, b))
			break
	for y in range(h):
		if not _is_near_black(px[w // 2, y]):
			r, g, b, _ = px[w // 2, min(h - 1, y + 8)]
			edge_samples.append((r, g, b))
			break
	for x in range(w - 1, -1, -1):
		if not _is_near_black(px[x, h // 2]):
			r, g, b, _ = px[max(0, x - 8), h // 2]
			edge_samples.append((r, g, b))
			break
	for y in range(h - 1, -1, -1):
		if not _is_near_black(px[w // 2, y]):
			r, g, b, _ = px[w // 2, max(0, y - 8)]
			edge_samples.append((r, g, b))
			break

	if not edge_samples:
		raise RuntimeError(
			'Could not sample brand blue from artwork. '
			'A new full-square graphical source is required.'
		)

	n = len(edge_samples)
	edge = (
		sum(s[0] for s in edge_samples) // n,
		sum(s[1] for s in edge_samples) // n,
		sum(s[2] for s in edge_samples) // n,
	)
	# Slightly brighter center wash (still in the azure family).
	center = (
		min(255, edge[0] + 18),
		min(255, edge[1] + 22),
		min(255, edge[2] + 8),
	)
	return edge, center


def _is_object_pixel(rgb: tuple[int, int, int], edge_blue: tuple[int, int, int]) -> bool:
	"""True when pixel is calendar/clock content, not blue wash / seam."""
	r, g, b = rgb
	# Near-white calendar body / rings / clock face.
	if r > 200 and g > 200 and b > 200:
		return True
	# Red header / briefcase tile.
	if r > 160 and g < 120 and b < 140:
		return True
	# Green sun tiles.
	if g > 140 and g > r + 20 and g > b + 10:
		return True
	# Night moon tiles (blue-ish but not matching background wash).
	if b > 150 and b > r + 40 and g < 180 and _dist(rgb, edge_blue) > 55:
		return True
	# Dark clock hands / tick marks.
	if _luma(r, g, b) < 90 and _dist(rgb, edge_blue) > 70:
		return True
	# Soft grey empty day tiles.
	if 150 < r < 220 and abs(r - g) < 20 and abs(g - b) < 20 and _luma(r, g, b) > 160:
		return True
	return False


def rebuild_full_square(src: Image.Image) -> Image.Image:
	"""Composite object pixels onto a continuous radial blue square."""
	rgba = src.convert('RGBA')
	# Work at source resolution, then downscale for quality.
	edge_blue, center_blue = _sample_blues(rgba)
	w, h = rgba.size
	px = rgba.load()

	# Build object alpha mask.
	mask = Image.new('L', (w, h), 0)
	mpx = mask.load()
	for y in range(h):
		for x in range(w):
			r, g, b, a = px[x, y]
			if a < 250 or _is_near_black((r, g, b, a)):
				continue
			if _is_object_pixel((r, g, b), edge_blue):
				mpx[x, y] = 255

	# Soften mask slightly so object edges stay anti-aliased.
	mask = mask.filter(ImageFilter.GaussianBlur(radius=0.8))
	# Dilate a touch via max filter to keep ring edges.
	mask = mask.filter(ImageFilter.MaxFilter(3))

	# Continuous radial blue background (no rounded-tile seam).
	bg = Image.new('RGBA', (w, h), (*edge_blue, 255))
	bpx = bg.load()
	cx, cy = w / 2.0, h / 2.0
	max_r = math.sqrt(cx * cx + cy * cy)
	for y in range(h):
		for x in range(w):
			t = math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / max_r
			# Center lighter → edge deeper azure.
			t = min(1.0, t * 1.05)
			r = int(center_blue[0] * (1 - t) + edge_blue[0] * t)
			g = int(center_blue[1] * (1 - t) + edge_blue[1] * t)
			b = int(center_blue[2] * (1 - t) + edge_blue[2] * t)
			bpx[x, y] = (r, g, b, 255)

	# Paste original RGB through object mask onto clean blue.
	base = Image.new('RGBA', (w, h))
	base.paste(bg, (0, 0))
	base.paste(rgba, (0, 0), mask)

	# Final hard guarantee: corners are opaque non-black.
	out_px = base.load()
	for cx_, cy_ in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
		r, g, b, a = out_px[cx_, cy_]
		if a < 250 or _luma(r, g, b) <= BLACK_LUMA_MAX:
			out_px[cx_, cy_] = (*edge_blue, 255)
	return base


def prepare_icon(src_path: Path, dst_path: Path) -> dict:
	src = Image.open(src_path)
	rebuilt = rebuild_full_square(src)
	if rebuilt.size != (TARGET, TARGET):
		rebuilt = rebuilt.resize((TARGET, TARGET), Image.Resampling.LANCZOS)
	dst_path.parent.mkdir(parents=True, exist_ok=True)
	rebuilt.save(dst_path, format='PNG', optimize=True)
	size_kb = dst_path.stat().st_size / 1024
	px = rebuilt.load()
	corner_ok = True
	for cx, cy in ((0, 0), (TARGET - 1, 0), (0, TARGET - 1), (TARGET - 1, TARGET - 1)):
		r, g, b, a = px[cx, cy]
		if a < 250 or _luma(r, g, b) <= BLACK_LUMA_MAX:
			corner_ok = False
	return {
		'source': str(src_path),
		'output': str(dst_path),
		'width': TARGET,
		'height': TARGET,
		'mode': rebuilt.mode,
		'size_kb': round(size_kb, 2),
		'max_kb': 1024,
		'pass_size': size_kb <= 1024,
		'corners_opaque_blue': corner_ok,
	}


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument('--src', type=Path, default=Path('assets/icon_gpt.png'))
	parser.add_argument(
		'--dst',
		type=Path,
		default=Path('release-artifacts/google-play/icon-512.png'),
	)
	args = parser.parse_args()
	if not args.src.is_file():
		print(f'Source missing: {args.src}', file=sys.stderr)
		return 1
	info = prepare_icon(args.src, args.dst)
	print(json.dumps(info, indent=2))
	if not info['corners_opaque_blue']:
		print('Corner fill failed; new graphical source required.', file=sys.stderr)
		return 3
	return 0 if info['pass_size'] else 2


if __name__ == '__main__':
	raise SystemExit(main())
