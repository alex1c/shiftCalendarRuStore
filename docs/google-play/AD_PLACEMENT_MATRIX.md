# Ad placement matrix — Phase 3

**SDK:** yandex-mobile-ads **8.7.0** · Yandex-only · No AdMob serving  
**GP channel:** `optionalAdsEnabled: false` (IDs configured, runtime null)

## Banners (sticky bottom)

| Screen | Placement key | RuStore unit | GP logical / unit | Banner? |
|--------|---------------|--------------|-------------------|---------|
| Calendar | `calendar` | R-M-20020358-3 | GP_BANNER_CALENDAR / -7 | Yes |
| Today | `today` | -3 | GP_BANNER_TODAY / -8 | Yes |
| Statistics | `statistics` | -3 | GP_BANNER_STATS / -9 | Yes |
| More | `more` | -3 | GP_BANNER_OTHER / -10 | Yes |
| Profiles | `profiles` | -3 | OTHER / -10 | Yes |
| MySchedule | `my_schedule` | -3 | OTHER / -10 | Yes |
| Salary | `salary` | -3 | OTHER / -10 | Yes |
| SalarySettings | `salary_settings` | -3 | OTHER / -10 | Yes |
| Notifications | `notifications` | -3 | OTHER / -10 | Yes |
| Backup | `backup` | -3 | OTHER / -10 | Yes |
| EditDay | `edit_day` | -3 | OTHER / -10 | Yes |
| About | `about` | -3 | OTHER / -10 | Yes |
| Onboarding | — | — | — | **No** |
| Learning | — | — | — | **No** (protected) |
| Privacy / Consent | — | — | — | **No** (protected) |

Layout: `Screen` footer + `BannerAdSlot` — hides on keyboard / no-fill (no empty reserve).

## Interstitials

| Trigger | When | RuStore | GP unit |
|---------|------|---------|---------|
| `schedule_share_return` | After Share sheet returns (PDF path); not before generate/share | R-M-20020358-5 | GP_INTERSTITIAL_SHARE (-11) |
| `launch_threshold` | After cold-launch counter hits random 10–15; safe post-main attempt | same | GP_INTERSTITIAL_LAUNCH (-12) |

**Disabled legacy:** `statistics_viewed`, `pdf_shared`, `neutral_navigation`.

## Frequency (starting config)

- Global cooldown: **120s**
- Max per session: **3**
- No consecutive without cooldown
- No first-run onboarding / protected / keyboard / background / share-sheet / consent-denied / channel-off
