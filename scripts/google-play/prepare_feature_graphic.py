#!/usr/bin/env python3
"""Resize/crop a generated feature graphic to exact Google Play 1024x500 PNG.

Requirements (official): JPEG or 24-bit PNG with no alpha, 1024x500.
Phase 7.1: no text, no store logos, language-independent composition.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from PIL import Image


TARGET_W = 1024
TARGET_H = 500


def cover_crop(img: Image.Image, tw: int, th: int) -> Image.Image:
	"""Scale to cover target aspect, then center-crop (no stretch distortion)."""
	src = img.convert('RGB')
	sw, sh = src.size
	scale = max(tw / sw, th / sh)
	nw = max(tw, int(round(sw * scale)))
	nh = max(th, int(round(sh * scale)))
	resized = src.resize((nw, nh), Image.Resampling.LANCZOS)
	left = (nw - tw) // 2
	top = (nh - th) // 2
	return resized.crop((left, top, left + tw, top + th))


def prepare(src: Path, dst: Path) -> dict:
	img = Image.open(src)
	out = cover_crop(img, TARGET_W, TARGET_H)
	assert out.size == (TARGET_W, TARGET_H)
	assert out.mode == 'RGB'
	dst.parent.mkdir(parents=True, exist_ok=True)
	out.save(dst, format='PNG', optimize=True)
	size_kb = dst_path_size = dst.stat().st_size / 1024
	return {
		'source': str(src),
		'output': str(dst),
		'width': TARGET_W,
		'height': TARGET_H,
		'mode': out.mode,
		'has_alpha': False,
		'size_kb': round(dst_path_size, 2),
	}


def main() -> int:
	parser = argparse.ArgumentParser(description=__doc__)
	parser.add_argument('--src', type=Path, required=True)
	parser.add_argument(
		'--dst',
		type=Path,
		default=Path('release-artifacts/google-play/feature-graphic-1024x500.png'),
	)
	args = parser.parse_args()
	if not args.src.is_file():
		print(f'Source missing: {args.src}', file=sys.stderr)
		return 1
	info = prepare(args.src, args.dst)
	print(json.dumps(info, indent=2))
	return 0


if __name__ == '__main__':
	raise SystemExit(main())
