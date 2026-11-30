Phase 5.4 synthetic export samples

- sample-synthetic.ics — hand-authored RFC 5545 sketch matching domain
  conventions (floating local times, overnight DTEND, privacy-safe UID host).
  Not personal data.

- PNG samples are produced on-device via CalendarExportImageView + view-shot.
  Automated tests cover the export data model (42-cell grids, combined mode,
  week-start). A binary PNG fixture is intentionally omitted from git to avoid
  large opaque blobs; capture during final Phase 5 QA.
