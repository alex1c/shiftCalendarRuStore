# Privacy Policy — Shift Calendar (DRAFT — EN)

**Status:** Unpublished draft for review. Planned host: `https://forest-music.ru/privacy/shiftcalendar/`  
**Developer:** ForestMusic · Contact: rustore-alex1c@yandex.ru  
**Package:** `com.calculatorplatform.shiftcalendar`  
**Effective date:** TBD (do not publish unfinished text)

## 1. Who we are

ForestMusic publishes the Android app “Shift Calendar” / «Мой график смен». Website: https://forest-music.ru

## 2. What the app stores on your device

Schedules, custom shifts, day changes (including vacation/sick/extra), profile names, optional salary estimate settings, reminder settings, learning hints, and privacy choices. There is **no ForestMusic account** and **no ForestMusic cloud sync**.

## 3. Notifications

Local shift reminders are created on your device after you grant Android notification permission. Reminder text is generated on-device.

## 4. Backups, exports, widgets and Android Auto Backup

JSON backups, PDF documents, PNG calendar/comparison images and ICS calendar files are created locally when you choose those features. Home-screen widgets show a derived on-device schedule snapshot (no salary or notes). If you use Android Share or save a file outside the app, the destination app/service you choose controls further processing. ForestMusic does not receive those files automatically. Clearing app data cannot delete copies you already shared.

**Google Play builds:** automatic Android Auto Backup of app data is disabled (`allowBackup=false`) so schedules, salary settings and consent are not silently uploaded to cloud backup. This does **not** guarantee every OEM device-to-device transfer path is disabled.

**RuStore builds:** platform backup defaults may remain enabled; explicit in-app JSON backup/restore is available on both channels.

## 5. Optional application analytics (AppMetrica)

If you allow application analytics, AppMetrica may process technical usage events and identifiers as described by Yandex. We allowlist event properties and do **not** send salary amounts, free-text notes, profile names, or exact schedule contents in custom events.

You can withdraw analytics in **Privacy** settings. This does not delete historical data already held by Yandex.

## 6. Optional advertising (Yandex Mobile Ads)

If you allow advertising, Yandex Mobile Ads may show banners/interstitials and process advertising/technical identifiers per Yandex policy. Denying ads stops in-app ad requests and sets the SDK user-consent flag to false on launch.

**Limitation:** Turning off application analytics does not guarantee the advertising SDK emits zero vendor telemetry. Yandex Mobile Ads embeds AppMetrica analytics components for ad diagnostics that are separate from optional application analytics.

Google Play builds keep the production ads channel disabled until owner approval. Monetization is Yandex-only; there is no Google AdMob ad serving in this app. Because ads are not served through Google AdMob/Ad Manager, a Google-certified CMP is not used; the in-app consent screen is the first-party gate described above.

## 7. Location

The app does not request location permissions and does not read GPS, Wi-Fi, or cell location APIs. We disable AppMetrica location tracking and Yandex ads location consent in code. Vendors may still process IP addresses on their servers (including possible approximate location derived from IP) — see their policies. Absence of Android location permissions does not prove absence of all IP-based processing.

## 8. Consent model

Optional advertising and application analytics use **independent** durable choices stored on the device. The in-app consent UI is a **first-party purpose gate**, not a Google-certified / IAB-registered CMP. Declining optional processing does not block core calendar, PDF or backup features.

## 9. Children

The app is not directed to children under 13 (or equivalent minimum age).

## 10. Your choices and deletion

- Change or withdraw optional ads/analytics in Privacy settings.  
- Clear local app data in Privacy settings (schedules, profiles, salary, notifications, hints, consent) or uninstall the app.  
- Local clear cancels scheduled reminders on the device.  
- Email rustore-alex1c@yandex.ru for privacy questions or deletion **requests** regarding data processed by us/vendors.  
- Local delete does **not** erase files you already shared/exported or data retained by Yandex under their policies.

## 11. International users

Optional SDKs may process data in other countries. Store listing and policy language may vary by channel (RuStore / Google Play). This draft is not a claim of worldwide legal compliance.

## 12. Changes

We may update this policy and will post a new effective date on the published URL.
