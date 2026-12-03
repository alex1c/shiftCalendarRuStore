# Ответы для Google Play Console — «Мой график смен»

**Статус:** черновик для владельца (не финальная подача).  
**Пакет:** `com.calculatorplatform.shiftcalendar`  
**Дата подготовки:** 2026-12-01 · **Phase 9.7 freeze update:** 2026-12-03  
**Актуальные инструкции:** [`PLAY_CONSOLE_OWNER_INSTRUCTIONS_RU.md`](./PLAY_CONSOLE_OWNER_INSTRUCTIONS_RU.md) · Data Safety: [`DATA_SAFETY_DRAFT.md`](./DATA_SAFETY_DRAFT.md)  
**SDK для сверки:** Yandex Mobile Ads **8.7.0**; AppMetrica analytics **8.5.1** (сверить native pin)  
**Спрос рекламы:** только Yandex (AdMob serving отсутствует; UMP не активен)  
**Канал GP ads:** `optionalAdsEnabled=true`  
**Важно (9.5):** отказ от **персонализации** ≠ остановка рекламных запросов; UNKNOWN/EEA — availability-first / CONSENT_REQUIRED serve path. Устаревшие фразы ниже про «refuse → нет init» **не использовать** при submit.

Официальные опоры:
- [AppMetrica Data Safety](https://yandex.com/support/appmetrica-io/en/data-security/google-data-safety)
- [Yandex Ads App Privacy (Android)](https://ads.yandex.com/helpcenter/en/dev/android/app-privacy-android)
- [Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Advertising ID](https://support.google.com/googleplay/android-developer/answer/6048248)

---

## 1. Ads (реклама в приложении)

| Поле | Значение |
|------|----------|
| **Предлагаемый выбор** | **Да** — для monetized AAB с `optionalAdsEnabled=true` |
| **Обоснование** | Sticky-баннеры + interstitial после share-return и cold-launch 10–15; Yandex Mobile Ads 8.7.0; init только после ads grant (UNKNOWN/EEA) |
| **Доказательства** | `src/config/store.ts`, `src/config/ads.ts`, `PHASE_OPTION_F_F4_FINAL_REPORT.md` |
| **Подтверждение владельца** | **Да** — при загрузке monetized AAB |

---

## 2. Advertising ID

| Поле | Значение |
|------|----------|
| **Предлагаемый выбор** | **Да** — приложение использует Advertising ID (через Yandex Ads / связанные компоненты; в графе зависимостей есть `play-services-ads-identifier`, **не** AdMob fill) |
| **Обоснование** | Документация Yandex Ads указывает обработку AAID при разрешении платформы; AppMetrica также может использовать идентификаторы |
| **Доказательства** | Gradle deps; [Yandex Ad ID](https://ads.yandex.com/helpcenter/en/dev/android/ad-id); Data Safety вендоров |
| **Подтверждение владельца** | **Да** — сверить точные формулировки Console с гайдами для **8.7.0 / 8.5.1** |
| **Не отмечать как verified** | Точный список всех подкатегорий ID без сверки vendor Data Safety |

---

## 3. Data Safety (безопасность данных)

### 3.1 Общие вопросы

| Вопрос | Предлагаемый ответ | Причина | Подтверждение |
|--------|-------------------|---------|---------------|
| Собирает / передаёт данные пользователей? | **Да** — когда пользователь разрешил опциональные SDK | Локальные графики/зарплата **сами по себе** не «сбор» разработчиком; off-device — через Yandex после цели | Владелец |
| Данные шифруются при передаче? | **Да** для HTTPS SDK (как заявляют вендоры) | Стандарт TLS; не подменять без vendor guide | Сверить vendor |
| Пользователь может запросить удаление? | **Да** — email `rustore-alex1c@yandex.ru` + локальная очистка в приложении | Локальный wipe ≠ wipe бэкендов Яндекса | Владелец |
| Независимый security review? | **Нет** | Не проводился | — |

### 3.2 Категории (только off-device / shared)

| Категория | Предложение | Условие | Verified? |
|-----------|-------------|---------|-----------|
| App activity | **Да → AppMetrica** | Цель analytics = granted | Allowlist в коде; точные типы — сверить AppMetrica guide |
| Device or other IDs | **Да → SDK** | После разрешения целей | **Требует сверки** vendor pages для 8.5.1 / 8.7.0 |
| Advertising ID | **Да → Ads** | Цель ads = granted (и платформа разрешает) | **Требует сверки** |
| Approximate location | **Не утверждать Yes/No без сверки** | Нет location permission / GPS в приложении; IP у вендора возможен | **Owner VERIFY** |
| Personal info (имена, зарплата, заметки, графики) | **Нет** off-device через телеметрию приложения | Allowlist + denylist | Код inventory |
| Photos / contacts / financial info | **Нет** | Не запрашивается | Код / манифест |
| Локальные графики, профили, зарплата, виджеты, PDF/PNG/ICS | **Не объявлять как collected** только из-за хранения на устройстве | On-device; уходят только при явном Share пользователем | `DATA_INVENTORY.md` |

### 3.3 Цели обработки (типовые формулировки)

- Advertising / marketing — Yandex Mobile Ads после согласия  
- Analytics — AppMetrica после согласия  
- App functionality — локальные данные на устройстве (не developer collection)

**Подтверждение владельца:** **Да** — финальные галочки Console после сверки vendor Data Safety для точных версий.

---

## 4. App access (доступ к приложению)

| Поле | Значение |
|------|----------|
| **Предлагаемый выбор** | Все функции доступны **без** логина / специального доступа |
| **Обоснование** | Нет аккаунта ForestMusic; нет закрытых разделов для ревьюеров |
| **Подтверждение владельца** | Низкий риск; желательно подтвердить |

---

## 5. Target audience / Children

| Поле | Значение |
|------|----------|
| **Предлагаемый выбор** | Целевая аудитория **18+** (или взрослые); приложение **не** направлено на детей |
| **Обоснование** | Политика: not directed to children under 13; реклама/аналитика с согласием |
| **Подтверждение владельца** | **Да** — выбрать точные возрастные бакеты Console |
| Content rating | Утилита / продуктивность / календарь смен; без UGC | Анкета IARC | Владелец проходит questionnaire |

---

## 6. Аккаунт и удаление данных

| Поле | Значение |
|------|----------|
| Аккаунты в приложении | **Нет** → требования account deletion URL **не применимы** как к account-based app |
| Удаление данных | In-app «очистить локальные данные» + email `rustore-alex1c@yandex.ru` |
| URL политики | `https://forest-music.ru/privacy/shiftcalendar/` (после деплоя Landing) |
| Ограничение | Не обещать удаление уже расшаренных файлов и данных на стороне Яндекса |
| **Подтверждение владельца** | **Да** — текст deletion в Console и Privacy Policy URL в листинге |

---

## 7. Monetized Google Play release (после F4 flip)

Использовать **только** для AAB, где `optionalAdsEnabled=true` и реклама реально может запрашиваться.

| Поле | Значение для monetized AAB |
|------|----------------------------|
| Contains ads | **Да** |
| Advertising ID | **Да** (Yandex Ads / identifier lib; не AdMob fill) |
| Data Safety — advertising / marketing | **Да** — Yandex Mobile Ads после ads grant (`setUserConsent(true)`); STANDARD notice ack на RuStore/explicit RU; UNKNOWN/EEA refuse → SDK не инициализируется |
| Data Safety — analytics | **Да** при granted analytics → AppMetrica |
| Device / other IDs | **Да** → SDK — **сверить** vendor Data Safety 8.7.0 / 8.5.1 |
| Approximate location | **Owner VERIFY** (нет GPS permission; возможен IP у вендора) |
| Personal info / schedules / salary off-device via telemetry | **Нет** (allowlist) |
| Deletion | Email + in-app local clear; не обещать wipe Яндекса |

**Не** подавать monetized-декларации на ads-off AAB и наоборот.

## 8. Что владелец должен подтвердить перед submit

1. Живые URL политики (EN/RU) и ссылка в Play listing.  
2. Data Safety категории Device IDs / AAID / approximate location — по **актуальным** страницам Yandex для 8.7.0 и AppMetrica 8.5.1.  
3. Ads declaration = Yes в момент публикации сборки с включённым GP ads.  
4. Advertising ID declaration.  
5. Возрастные бакеты / Families policy (не Families).  
6. ~~Кабинет `-7…-12`~~ — **PASS** (владелец, 2026-12-01: banner/interstitial + Max CPM).  
7. Подписанный monetized AAB (канал уже `true` в коде).

## 9. Не считать verified без доказательств

- Полный перечень подкатегорий, которые собирают вложенные компоненты Mobile Ads / AppMetrica  
- Approximate location (IP)  
- Commercial fill / legal compliance solely from F2 demo ads  

- Результаты кабинета Yandex (типы креативов)  
- Packet capture (статус **NOT PASS** до фактического захвата)
