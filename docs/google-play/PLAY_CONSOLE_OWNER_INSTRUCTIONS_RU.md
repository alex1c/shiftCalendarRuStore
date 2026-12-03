# Инструкции владельца — Google Play Console (финальный релиз)

**Приложение:** «Мой график смен»  
**Пакет:** `com.calculatorplatform.shiftcalendar`  
**Версия для загрузки:** `1.1.0` (versionCode **4**) — после сборки подписанного AAB  
**Политика:** https://forest-music.ru/privacy/shiftcalendar/  
**RU:** https://forest-music.ru/privacy/shiftcalendar/ru.html  
**app-ads.txt:** https://forest-music.ru/app-ads.txt  

Фаза 9.7: feature freeze. **AAB в этой фазе не собирался.** Codex checkpoint ещё не запускался.

---

## 1. Перед загрузкой AAB (владелец)

1. Убедиться, что на машине сборки задан `SHIFT_CALENDAR_SIGNING_PROPERTIES` и keystore **совместим с текущим RuStore** upload-ключом (если тот же пакет/подпись).  
2. Включить / проверить **Play App Signing** в Console.  
3. Собрать **production** AAB: `APP_STORE=googleplay`, `APP_VARIANT=production`, **без** `EXPO_PUBLIC_QA_*`, **без** demo ads.  
4. Прогнать `npm run validate:release-config:googleplay` на той же конфигурации.  
5. Дождаться независимого **Codex** checkpoint (отдельная фаза).

---

## 2. Создание / карточка приложения

| Поле | Значение |
|------|----------|
| Название | Мой график смен |
| Пакет | com.calculatorplatform.shiftcalendar |
| Категория | Обычно «Производительность» / аналог (уточнить в Console) |
| Контакт email | rustore-alex1c@yandex.ru |
| Сайт | https://forest-music.ru |
| Политика конфиденциальности | https://forest-music.ru/privacy/shiftcalendar/ |

Загрузить **feature graphic** `1024×500` и скриншоты из `release-artifacts/google-play/` (10 локалей: ru, en, de, es, fr, pt-BR, it, pl, tr, id). Тексты листингов — `release-artifacts/google-play/listing/<locale>/`.

---

## 3. Объявления (Ads)

1. **Приложение содержит рекламу:** **Да**.  
2. Рекламный спрос: только **Yandex Mobile Ads** (не AdMob fill).  
3. Не включать UMP / AdMob APPLICATION_ID без отдельного решения владельца.

---

## 4. Advertising ID

1. **Использует Advertising ID:** **Да** (через Yandex Ads / `play-services-ads-identifier`).  
2. Цель: реклама (и при включённой аналитике — возможно AppMetrica; сверить гайды вендоров).  
3. Не отмечать как «проверено побайтно» без сверки актуальных страниц Data Safety Яндекса для **8.7.0** / AppMetrica.

---

## 5. Data Safety (безопасность данных)

Использовать черновик `DATA_SAFETY_DRAFT.md` (фаза 9.7), **не** старые формулировки F4 про «refuse → нет init SDK» для EEA/UNKNOWN.

Кратко:

- Собирает/передаёт данные: **Да** (SDK после соответствующих условий).  
- Шифрование в транзите: **Да** (HTTPS; сверить вендоров).  
- Удаление: email + локальная очистка; не обещать wipe Яндекса.  
- App activity → AppMetrica при согласии на аналитику.  
- Device / Advertising ID → SDK; approximate location — **не утверждать** без сверки (IP возможен).  
- Персональные данные графиков/зарплаты/заметок **не** уходят в телеметрию приложения.  
- После отказа от **персонализации** реклама **может** продолжаться с `setUserConsent(false)` — это **не** «обработка без правовых оснований».  
- Play Billing `countryCode` — только эфемерный UI-gate; не юрисдикция и не аналитика.

---

## 6. Доступ к приложению / аудитория

- Все функции без логина.  
- Не для детей / не Families; целевая аудитория взрослые (точные бакеты — выбор владельца).  
- Content rating questionnaire (IARC) — пройти в Console.

---

## 7. После загрузки

1. Внутреннее / закрытое тестирование подписанного AAB на устройстве.  
2. Проверить, что в production **нет** `[DEMO AD]`.  
3. Сверить RuStore-канал отдельно (свои блоки `-1…-6`, своя подпись).  
4. Публикация — только после Codex PASS и явного решения владельца.

---

## 8. Чего не делать

- Не активировать UMP / AdMob «на всякий случай».  
- Не обещать в Console, что отказ от персонализации останавливает весь SDK.  
- Не утверждать, что страна аккаунта Play = физическая юрисдикция.  
- Не публиковать QA APK / demo units в production track.
