# Changelog

Notable changes to StudyOS will be recorded here. Versions follow the major.minor.patch convention.

## [1.0.0] — Prepared locally; public release pending

### Added

- Eight integrated modules: Overview, Assignments, Focus Timer, Notes, Calendar, GPA Calculator, Analytics and Settings.
- Configurable study sessions, study streaks, charts and assignment tracking.
- Markdown notes, academic events and credit-weighted GPA calculation.
- Student profiles, responsive navigation and light/dark themes.
- Local persistence, JSON backup export, validated import and workspace reset.
- Installable PWA, offline caching, application icons and update notifications.
- Error boundary, toast notifications and package-derived application version.

### Improved

- Lazy-loaded pages and split production bundles.
- Timer reliability, date refresh handling and update interval cleanup.
- Storage schema validation and protection against overwriting corrupted records.
- Immediate reload after successful backup restoration and best-effort rollback on failure.
- Removed unused dependencies and template assets; added backup and environment ignore rules.

### Verification and known issues

- Latest local technical cleanup: commit `7f92a2d`; lint reported zero warnings and errors and the production build succeeded.
- Manual PWA and workspace checks passed as reported by the maintainer.
- Four moderate development dependency audit findings remain; see SECURITY.md.
- No comprehensive automated test suite, cloud sync or active timer recovery across reloads.
