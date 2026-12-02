# Руководство владельца: тексты листинга в Google Play Console

Документ для ручной вставки метаданных Phase 8. Публикация в этом этапе **не** выполняется.

## Официальные лимиты (проверено 2026-12-02)

Источник: [Create and set up your app](https://support.google.com/googleplay/android-developer/answer/9859152)

| Поле в Console | Лимит |
|----------------|-------|
| App name / название | 30 символов |
| Short description / краткое описание | 80 символов |
| Full description / полное описание | 4000 символов |

Лимиты одинаковы для full-width и half-width символов.

## Где вставлять

1. Откройте Play Console → приложение Shift Calendar.
2. **Grow users → Store presence → Store listings** (названия меню могут слегка отличаться в русской локали Console).
3. Выберите **основной** листинг (default language = **English (United States)**).
4. Для каждого языка: добавьте перевод / custom translation, затем вставьте три файла из репозитория.

## Файлы для копирования

Корень: `release-artifacts/google-play/listing/`

| Язык Console | Папка | Файлы |
|--------------|-------|-------|
| English (United States) | `en/` | `title.txt`, `short-description.txt`, `full-description.txt` |
| Русский | `ru/` | то же |
| Deutsch | `de/` | то же |
| Español | `es/` | то же |
| Français | `fr/` | то же |
| Português (Brasil) | `pt-BR/` | то же |
| Italiano | `it/` | то же |
| Polski | `pl/` | то же |
| Türkçe | `tr/` | то же |
| Indonesia | `id/` | то же |

## Порядок действий на язык

1. Откройте `title.txt` → скопируйте **одну** строку без лишних пробелов в конце → вставьте в App name.
2. Откройте `short-description.txt` → вставьте в Short description. Не дублируйте его в начале Full description.
3. Откройте `full-description.txt` → вставьте целиком в Full description (абзацы сохранить).
4. Проверьте счётчик символов в Console (он должен совпасть с `listing-validation.json`).
5. Сохраните черновик. **Не** отправляйте на проверку / публикацию без отдельного решения.

## Скриншоты и графика

- Телефонные скриншоты Phase 7.3: `release-artifacts/google-play/screenshots/<locale>/01`…`08`.
- Иконка 512: `release-artifacts/google-play/icon-512.png`.
- Feature graphic: `release-artifacts/google-play/feature-graphic-1024x500.png`.
- Порядок слотов не менять (календарь → сегодня → сравнение → виджеты → зарплата → статистика → шаблоны → экспорт).

## Категория и теги

- Тип: приложение.
- Категория: **Productivity**.
- Теги: до 5; приоритет **Calendar** и другие, которые очевидно соответствуют листингу. Не ставить Health без юридической/продуктовой необходимости.

## Чего нельзя писать вручную

- «Без рекламы», «#1», «лучшее приложение», «точный расчёт зарплаты как у работодателя», «облачная синхронизация», «считает налоги по закону».
- Повтор одних и тех же ключевых слов списком (риск политики Metadata).

## Проверка перед сохранением

```text
python scripts/google-play/validate_listing_metadata.py
```

Ожидается `"overall_ok": true` в `release-artifacts/google-play/listing-validation.json`.

## Связанные документы

- Стратегия: `ASO_STRATEGY.md`
- Исследование: `COMPETITOR_KEYWORD_RESEARCH.md`
- Матрица: `LISTING_METADATA_MATRIX.md`
- Страны: `COUNTRY_PRIORITIES.md`
