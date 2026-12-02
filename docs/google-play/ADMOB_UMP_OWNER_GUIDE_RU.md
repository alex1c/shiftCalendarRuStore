# Руководство владельца: AdMob + Google UMP (без выдуманных ID)

**Статус:** действия владельца. Код приложения **не** подставляет APPLICATION_ID.  
**Цель:** включить стандартные формы Google UMP для Google Play, оставив Yandex Mobile Ads единственным рекламным SDK.  
**Не делать:** не добавлять рекламные блоки AdMob «ради UMP», если продукт их не выбрал.

Официальные источники:

- [Настройка UMP (Android)](https://developers.google.com/admob/android/privacy)
- [Privacy & messaging](https://support.google.com/admob/answer/10107561)
- [Политика согласия пользователей в ЕС](https://support.google.com/admob/answer/10113209)
- [Yandex TCF v2](https://ads.yandex.com/helpcenter/ru/dev/android/tcf-2-0)

---

## 1. Регистрация приложения в AdMob

1. Войдите в [Google AdMob](https://admob.google.com/) тем же Google-аккаунтом, что используется для Play Console (рекомендуется).
2. **Приложения → Добавить приложение**.
3. Укажите платформу **Android**.
4. Если приложение уже в Play — найдите его по package name  
   `com.calculatorplatform.shiftcalendar` (production)  
   или зарегистрируйте вручную с тем же package name.
5. **Не** создавайте рекламные блоки (banner/interstitial), если вы не планируете показывать рекламу AdMob. Для UMP достаточно приложения и Privacy & messaging.

## 2. Получение APPLICATION_ID

1. В AdMob откройте приложение → **Настройки приложения**.
2. Скопируйте **Идентификатор приложения AdMob** вида  
   `ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`.
3. Передайте его в сборку **одним** из способов (без плейсхолдеров в релизе):
   - переменная окружения: `EXPO_PUBLIC_ADMOB_APPLICATION_ID=ca-app-pub-…~…`
   - или `app.json` → `expo.extra.admobApplicationId` (только реальное значение).
4. После задания ID выполните чистый prebuild Play-flavora, чтобы  
   `com.google.android.gms.ads.APPLICATION_ID` попал в AndroidManifest.

**Сейчас в репозитории:** `admobApplicationId` пуст → UMP работает в fallback-режиме до вашей конфигурации.

## 3. Privacy & messaging

1. AdMob → **Privacy & messaging**.
2. Создайте сообщение для **GDPR** (и при необходимости US states) типа **Consent**.
3. Используйте **стандартные формы Google** (не кастомный HTML CMP).
4. Включите показ для нужных регионов; сохраните черновик, затем **опубликуйте**.
5. Убедитесь, что сообщение привязано к приложению Shift Calendar.

## 4. Выбор Yandex как advertising partner

1. В редакторе Privacy & messaging откройте список **Ad partners / Advertising partners**.
2. Найдите и **включите Yandex** (рекламный партнёр / vendor для Additional Consent).
3. Сверьте с материалами Yandex Open Bidding: AC vendor id **1033** (проверка по live-списку обязательна).
4. Не полагайтесь только на TCF GVL-запись без AC, если AdMob выдаёт Yandex через Additional Consent.
5. Сохраните и **опубликуйте** сообщение заново после изменения партнёров.

## 5. Публикация consent messages

1. Статус сообщения: **Published** (не Draft).
2. Подождите распространения конфигурации (обычно минуты, иногда дольше).
3. На QA-сборке с `EXPO_PUBLIC_UMP_DEBUG_GEOGRAPHY=EEA` проверьте показ формы на физическом устройстве.
4. С `NOT_EEA` / без debug — форма не должна требоваться, если география не регулируется.

## 6. Обязательные декларации Google Play Console

В Play Console для приложения проверьте и заполните (точные формулировки — по актуальным вопросам Console; значения не выдумывать):

1. **Реклама** — приложение содержит рекламу (Yandex).
2. **Data safety** — данные, собираемые рекламным SDK / аналитикой, цели, optional vs required.
3. **Ads / EU user consent** — использование UMP / certified CMP для согласия в ЕЭЗ (когда применимо).
4. **Privacy policy URL** — тот же URL, что в `expo.extra.privacyPolicyUrl`.
5. При запросе Console: заявление о том, что используется Google UMP / Privacy & messaging.

## 7. Что вернуть в разработку после настройки

Сообщите (без публикации секретов в чат публично при необходимости — через защищённый канал):

| Поле | Статус |
|------|--------|
| `APPLICATION_ID` (`ca-app-pub-…~…`) | **ОЖИДАЕТСЯ** |
| Подтверждение: GDPR message Published | **ОЖИДАЕТСЯ** |
| Подтверждение: Yandex включён в ad partners | **ОЖИДАЕТСЯ** |
| Подтверждение: Data safety / Ads декларации обновлены | **ОЖИДАЕТСЯ** |

До получения APPLICATION_ID код продолжает независимую реализацию с честным fallback (`setUserConsent(false)` при неопределённости, без GeoIP).
