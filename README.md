<div align="center">
  <img src="public/studyos.svg" width="88" alt="StudyOS logo" />
  <h1>StudyOS</h1>
  <p><strong>Your studies. One workspace.</strong></p>
  <p>A free, open-source, local-first productivity workspace for students.</p>

  ![Version](https://img.shields.io/badge/version-1.0.0-4f46e5)
  [![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
  ![React](https://img.shields.io/badge/React-19-61DAFB)
  ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
  ![PWA](https://img.shields.io/badge/PWA-offline%20ready-7c3aed)

  **[Launch StudyOS](https://studyos-murex-three.vercel.app/)** · [Report a bug](https://github.com/dipansubaskota/studyos/issues)
</div>

![StudyOS dashboard in dark mode](docs/screenshots/overview-dark.png)

## About

StudyOS brings assignments, focus sessions, notes, deadlines and academic progress into one workspace. It runs in your browser without requiring an account or a backend database. Created by Dipansu Baskota as a student-led project with AI-assisted development.

## Features

| Module | What it does |
| --- | --- |
| Overview | View upcoming assignments, study time and progress. |
| Assignments | Organize deadlines, priorities and completion status. |
| Focus Timer | Customize Pomodoro sessions and breaks; track completed sessions. |
| Notes | Write Markdown notes with autosave, search, pinning and export. |
| Calendar | See assignment deadlines and add personal academic events. |
| GPA Calculator | Calculate credit-weighted semester and cumulative GPA with a configurable grade scale. |
| Analytics | Review study activity, streaks and assignment completion. |
| Settings | Personalize your profile and theme, export or restore backups. |

StudyOS supports responsive layouts, light and dark themes, and installation as a Progressive Web App on compatible browsers. Offline use is available after the application has been loaded and cached successfully.

## Screenshots

The following are genuine application captures using sample workspace data.

| Light dashboard | Assignments |
| --- | --- |
| ![Light dashboard](docs/screenshots/overview-light.png) | ![Assignments](docs/screenshots/assignments.png) |

| Focus timer — dark | Focus timer — light |
| --- | --- |
| ![Focus timer — dark](docs/screenshots/focus-dark.png) | ![Focus timer — light](docs/screenshots/focus-light.png) |

| Notes | Calendar |
| --- | --- |
| ![Notes](docs/screenshots/notes.png) | ![Calendar](docs/screenshots/calendar.png) |

| GPA calculator | Analytics |
| --- | --- |
| ![GPA calculator](docs/screenshots/gpa.png) | ![Analytics](docs/screenshots/analytics.png) |

<details>
<summary>Settings and mobile layout</summary>

![Settings](docs/screenshots/settings.png)

<img src="docs/screenshots/mobile.png" width="300" alt="StudyOS mobile dashboard" />

</details>

## Technology stack

React, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, React Markdown, remark-gfm, and Vite PWA / Workbox. Data is stored using browser localStorage.

## Getting started

Use the [live application](https://studyos-murex-three.vercel.app/) or run it locally. Use a Node.js version supported by the installed Vite version (development was tested with Node.js 26) and npm.

```bash
git clone https://github.com/dipansubaskota/studyos.git
cd studyos
npm ci
npm run dev
```

Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run lint` | Run lint checks |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |

Use the production build or live site to test service worker and offline behavior.

## Project structure

```text
src/
  components/    Shared UI and application infrastructure
  hooks/         Local storage, focus timer and date hooks
  lib/           Analytics, GPA, backup and validation utilities
  pages/         Workspace modules
  types/         TypeScript data models
public/          Application branding and PWA icons
docs/screenshots/  Application screenshots
```

## Privacy and limitations

- Workspace data stays in browser local storage; there is no account system or cloud synchronization. Hosting and ordinary web requests may still involve network metadata.
- Clearing site data or changing browsers, devices or origins can make saved workspace data unavailable. Export backups regularly and keep them private.
- An unfinished focus session is not preserved across a page reload.
- Backups are validated before restoration; local storage is not a transactional database. Backups are not encrypted by the application.
- At the initial release preparation, lint and production builds passed and the production dependency audit reported zero findings. The full dependency audit reported four moderate development dependency findings. These are historical checks, not a guarantee of security.
- Comprehensive automated testing is not yet in place. Browser and device compatibility may vary.

## Contributing

Feedback, bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidance and [SECURITY.md](SECURITY.md) for security reporting. See [CHANGELOG.md](CHANGELOG.md) for version history.

## License

StudyOS is licensed under the [MIT License](LICENSE).

Copyright © 2026 Dipansu Baskota.

Built for students, by a student.
