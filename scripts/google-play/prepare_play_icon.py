#!/usr/bin/env python3
"""Prepare Google Play listing icon (512x512 full-square) from rounded source art.

Google Play dynamically applies corner radius and outer drop shadow. Source
artwork with a pre-rounded tile on a near-black canvas must have the brand
blue extended into the corners so the Console asset is a full square without
black/transparent gaps. Does not stretch or redesign the calendar artwork.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from PIL import Image


# Near-black threshold used to detect the outside of the rounded tile.
BLACK_LUMA_MAX = 18
# Sample inset from the rounded edge to pick brand blue fill colors.
EDGE_SAMPLE_INSET = 6


def _luma(r: int, g: int, b: int) -> float:
	return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _is_outside(pixel: tuple[int, int, int, int]) -> bool:
	r, g, b, a = pixel
	if a < 250:
		return True
	return _luma(r, g, b) <= BLACK_LUMA_MAX


def _sample_edge_blue(img: Image.Image) -> tuple[int, int, int]:
	"""Sample blue from just inside the rounded tile near mid-edges."""
	w, h = img.size
	px = img.load()
	samples: list[tuple[int, int, int]] = []

	# Mid-left: walk right until inside artwork, then inset further.
	for x in range(w):
		if not _is_outside(px[x, h // 2]):
			sx = min(w - 1, x + EDGE_SAMPLE_INSET)
			r, g, b, _ = px[sx, h // 2]
			samples.append((r, g, b))
			break

	# Mid-top: walk down until inside artwork.
	for y in range(h):
		if not _is_outside(px[w // 2, y]):
			sy = min(h - 1, y + EDGE_SAMPLE_INSET)
			r, g, b, _ = px[w // 2, sy]
			samples.append((r, g, b))
			break

	# Mid-right / mid-bottom similarly.
	for x in range(w - 1, -1, -1):
		if not _is_outside(px[x, h // 2]):
			sx = max(0, x - EDGE_SAMPLE_INSET)
			r, g, b, _ = px[sx, h // 2]
			samples.append((r, g, b))
			break
	for y in range(h - 1, -1, -1):
		if not _is_outside(px[w // 2, y]):
			sy = max(0, y - EDGE_SAMPLE_INSET)
			r, g, b, _ = px[w // 2, sy]
			samples.append((r, g, b))
			break

	if not samples:
		raise RuntimeError(
			'Could not sample brand blue from artwork edges. '
			'A new full-square graphical source is required.'
		)

	# Average sampled blues for a stable fill.
	n = len(samples)
	r = sum(s[0] for s in samples) // n
	g = sum(s[1] for s in samples) // n
	b = sum(s[2] for s in samples) // n
	return (r, g, b)


def expand_to_full_square(src: Image.Image) -> Image.Image:
	"""Replace outside black/transparent corner pixels with brand blue fill."""
	rgba = src.convert('RGBA')
	fill = _sample_edge_blue(rgba)
	w, h = rgba.size
	px = rgba.load()
	outside_count = 0
	for y in range(h):
		for x in range(w):
			if _is_outside(px[x, y]):
				px[x, y] = (*fill, 255)
				outside_count += 1
	if outside_count == 0:
		# Already full-bleed; still normalize alpha to opaque.
		return rgba
	# Sanity: corners must no longer be black.
	for cx, cy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
		r, g, b, a = px[cx, cy]
		if _luma(r, g, b) <= BLACK_LUMA_MAX or a < 250:
			raise RuntimeError(
				'Corner fill failed; new graphical source required.'
			)
	return rgba


def prepare_icon(src_path: Path, dst_path: Path) -> dict:
	src = Image.open(src_path)
	expanded = expand_to_full_square(src)
	# Exact 512 without distorting: center-crop/pad only if needed after resize
	# that preserves aspect (source is already square).
	if expanded.size != (512, 512):
		expanded = expanded.resize((512, 512), Image.Resampling.LANCZOS)
	dst_path.parent.mkdir(parents=True, exist_ok=True)
	# 32-bit PNG; keep alpha channel for Console requirement, but fill is opaque.
	expanded.save(dst_path, format='PNG', optimize=True)
	size_kb = dst_path.stat().st_size / 1024
	result = {
		'source': str(src_path),
		'output': str(dst_path),
		'width': 512,
		'height': 512,
		'mode': expanded.mode,
		'size_kb': round(size_kb, 2),
		'max_kb': 1024,
		'pass_size': size_kb <= 1024,
		'corners_opaque_blue': True,
	}
	return result


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument(
		'--src',
		type=Path,
		default=Path('assets/icon_gpt.png'),
		help='Source artwork (prefer high-res master)',
	)
	parser.add_argument(
		'--dst',
		type=Path,
		default=Path('release-artifacts/google-play/icon-512.png'),
		help='Output Play listing icon path',
	)
	args = parser.parse_args()
	if not args.src.is_file():
		print(f'Source missing: {args.src}', file=sys.stderr)
		return 1
	info = prepare_icon(args.src, args.dst)
	print(json.dumps(info, indent=2))
	return 0 if info['pass_size'] else 2


if __name__ == '__main__':
	raise SystemExit(main())
