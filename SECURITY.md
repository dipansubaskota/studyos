# Security policy

## Supported versions

Version 1.0.x is the initial planned public release line. Maintenance is best-effort; there is no guaranteed response or patch schedule.

## Reporting a vulnerability

Once the repository is public, use GitHub private vulnerability reporting if enabled. If it is unavailable, contact the maintainer through a private contact method listed on [the maintainer's GitHub profile](https://github.com/dipansubaskota), if one is available. Do not post exploit details or private student data in public issues. A dedicated private reporting channel should be confirmed before public launch.

Include the affected version, reproduction steps, expected impact and any suggested mitigation. Use synthetic test data and avoid testing against other people's systems without permission.

## Known dependency findings

The local audit on 2026-12-06 reported zero findings with `npm audit --omit=dev` and four moderate findings with the full `npm audit`. These are audit snapshots, not proof of security.

The affected development dependency chain is vite-plugin-pwa -> workbox-build -> glob -> minimatch. Advisories:

- [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)
- [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g)
- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)
- [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)

The suggested forced audit fix would downgrade vite-plugin-pwa to 1.1.0, a breaking change. It has not been applied. Reassess compatible updates and retest before upgrading. Development dependencies can still pose build-time risks.

## Data safety

StudyOS uses unencrypted browser localStorage and JSON exports. Keep backups private, avoid sensitive information on shared devices, and maintain regular exports. Storage validation and best-effort restoration rollback reduce some risks but do not guarantee recovery or prevent concurrent-tab conflicts.

Preliminary repository checks found no obvious sensitive filenames or matching secret keywords in the current tracked files. A comprehensive history scan, penetration test and independent security audit have not been performed.
