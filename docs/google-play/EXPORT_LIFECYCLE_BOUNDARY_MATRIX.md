# Export Lifecycle Boundary Matrix (Phase 5.8)

**Branch:** `feature/google-play-adaptation`
**Formats:** PDF, PNG (single), comparison PNG, ICS
**Invariants:** A provenance · B artifact ownership · C async validity · D deletion truthfulness · E no recall of external handoffs · F no indefinite share wait · G cleanup failure/retry · H no stale ads

This matrix is the acceptance checklist for export ↔ wipe integrity. It is **not** a Checkpoint B self-approval.

## Stages × formats

| Stage | PDF | PNG / comparison PNG | ICS | Provenance | Owned artifacts | External side effect | Required check |
|-------|-----|----------------------|-----|------------|-----------------|----------------------|----------------|
| Source schedule / model | `buildMonthExportModel` stamps `sourceEpoch` from live clear generation | Same model (+ localized preview) | Schedule/overrides + explicit `sourceEpoch` at service entry | Data generation at model/request bind | None | None | Epoch must equal live generation |
| Preview creation | N/A (HTML built later) | `ShareExportScreen` `imageModel` | N/A | Preview carries model `sourceEpoch` | None | None | Wipe-begin bumps preview session; stale session cannot export |
| Preview rendering | N/A | `CalendarExportImageView` | N/A | Display only | None | None | No epoch mint on re-render |
| Native capture | N/A | `captureRef` → tmpfile (internal **or** external cache) | N/A | Assert `model.sourceEpoch` before capture | Register native URI immediately | Native file create | Abort if source epoch stale; register before move |
| Native PDF generation | `Print.printToFileAsync` → `cache/Print/*.pdf` | N/A | N/A | Assert source epoch before/after print | Register printed URI | Native file create | Same ownership rules as PNG temp |
| ICS serialization | N/A | N/A | `buildIcsCalendar` + `writeAsStringAsync` | Assert `sourceEpoch` before write | Target in `shift-calendar-exports` | None (local write) | Abort publish if epoch stale |
| Temp file create | Print UUID pdf | `ReactNative-snapshot-image*` | Direct write to owned dir | Bound to source epoch | Registry +/or owned dir | Disk | Register all temps outside owned dir |
| Move / publication | `File.move` into owned dir | `File.move` into owned dir | Already in owned dir | Re-assert after await | Unregister source only after absent; register target | None | Failed move → cleanup source; keep registry if still present |
| Preference loading | `readUiPreferences` (create + share dialog title) | Optional branding only on screen | Dialog title from i18n (sync) | Re-assert after prefs await | Unchanged | None | **No** `shareAsync` until post-prefs assert |
| Share availability | `Sharing.isAvailableAsync` | Same | Same | Re-assert after await | Unchanged | None | Abort if stale |
| External share handoff | `Sharing.shareAsync` | Same | Same | Assert **immediately** before call | File may leave device | System share sheet | Stale ops must not call shareAsync |
| Share completion | Sheet returns | Same | Same | Freeze creation epoch for ads | Unchanged | None | Cannot recall external copies (E) |
| Delayed advertising | 400 ms share-return | Same | Same | Frozen epoch + wipe-begin cancel | None | Interstitial request | Zero ads if epoch stale (H) |
| Cleanup (abort) | Delete owned + registered temps | `releaseCapture` + delete + registry | Delete owned file | N/A | Verified absence before unregister | None | Best-effort; retain registry on failure (G) |
| Local-data deletion | Drain exports → clear owned dir → legacy prefixes → **registered URIs** → clear registry metadata only after files gone | Same | Same | Wipe bumps generation | All known URIs removed or wipe `ok:false` | None | D + G; do not wait on share sheet (F) |

## Asynchronous boundaries (injection points for tests)

1. After model stamp / before native work
2. During / after `captureRef` or `printToFileAsync`
3. During `File.move` (forced failure)
4. Pause before publish (`runGuardedExport`)
5. During `isAvailableAsync`
6. During `readUiPreferences` (PDF share)
7. Immediately before `shareAsync`
8. After share, before 400 ms interstitial
9. Wipe-begin (timer cancel + preview session invalidate)

## Ownership locations

| Location | Examples | Cleanup authority |
|----------|----------|-------------------|
| `Paths.cache/shift-calendar-exports/` | `Moi_grafik_smen_*.pdf/png`, ICS | Directory list delete |
| `Paths.cache` root (legacy) | Historical `Moi_grafik_smen_*`, `shift_schedule_*`, `print.pdf` | Prefix scrub |
| App internal cache temps | `Print/*.pdf`, view-shot snapshots | URI registry + `releaseCapture` / `File.delete` |
| App external cache temps | view-shot when free-space prefers external | URI registry (not Paths.cache alone) |

## Explicit non-goals

- Recalling files already handed to another app
- Blocking wipe until the system share activity closes
- Changing interstitial frequency / consent / GP production ads
