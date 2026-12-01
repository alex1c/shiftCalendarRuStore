#!/usr/bin/env python3
"""Extract localized UI labels from i18n dictionaries for screenshot capture."""

from __future__ import annotations

import json
import re
from pathlib import Path


KEYS = [
	'tabs.calendar',
	'tabs.today',
	'tabs.stats',
	'tabs.more',
	'more.profiles',
	'more.mySchedule',
	'more.compare',
	'more.salary',
	'more.language',
	'common.share',
	'common.save',
	'common.ok',
	'common.cancel',
	'calendar.compareSchedules',
	'calendar.share',
	'currency.title',
	'currency.changeConfirmTitle',
	'salary.settings',
]


def extract(path: Path) -> dict[str, str]:
	text = path.read_text(encoding='utf-8')
	out: dict[str, str] = {}
	for key in KEYS:
		# Match single-line or simple quoted catalog entries.
		pat = rf"'{re.escape(key)}'\s*:\s*'((?:\\'|[^'])*)'"
		m = re.search(pat, text)
		if m:
			out[key] = m.group(1).replace("\\'", "'")
	return out


def main() -> None:
	root = Path('src/i18n/dictionaries')
	result: dict[str, dict[str, str]] = {}
	for path in sorted(root.glob('*.ts')):
		if path.stem in {'index', 'types'}:
			continue
		result[path.stem] = extract(path)
		print(path.stem, len(result[path.stem]), result[path.stem].get('tabs.calendar'))
	out = Path('scripts/google-play/ui-labels.json')
	out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
	print('wrote', out)


if __name__ == '__main__':
	main()
