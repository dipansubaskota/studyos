# StudyOS

**Your studies. One workspace.**

StudyOS is a free, local-first student productivity application created by [Dipansu Baskota](https://github.com/dipansubaskota). It brings academic planning, focused study and progress tracking into a single responsive workspace. No account or backend is required.

## Features

| Module | What it does |
| --- | --- |
| Overview | Assignment summaries, upcoming deadlines and study activity |
| Assignments | Create, prioritize, filter and complete academic tasks |
| Focus Timer | Configurable focus and break sessions with study history |
| Notes | Searchable, categorized, pinned notes with Markdown preview and export |
| Calendar | Assignment deadlines and personal academic events |
| GPA Calculator | Credit-weighted semester and cumulative GPA with configurable grade scales |
| Analytics | Study activity, assignment completion and academic progress charts |
| Settings | Student profile, themes, JSON backups and workspace reset |

StudyOS also supports responsive layouts, light and dark themes, installation as a Progressive Web App (PWA), offline access after caching, and user-controlled application updates.

## Technology stack

React, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, React Markdown, remark-gfm, vite-plugin-pwa, Workbox and Oxlint. Workspace data is stored in browser localStorage.

## Getting started

Install Git and a Node.js version compatible with the project's dependencies (development was verified using Node.js 26.14.0 and npm 11.21.3).

```sh
git clone https://github.com/dipansubaskota/studyos.git
cd studyos
npm ci
npm run dev
```

Open the local URL printed by Vite, normally http://localhost:5173/.

The clone command assumes the planned public repository is published at the address above. Until then, use your existing local checkout.

## Production build and checks

```sh
npm run lint
npm run build
npm run preview
```

Open the preview URL, normally http://localhost:4173/. The production output is in `dist/`. Preview is for local verification, not a production hosting server.

## Installation and offline use

Open a production deployment over HTTPS (or localhost for testing) in a compatible browser. Use the browser's install option when available. Allow the initial online visit to finish caching before going offline. Installation and offline behavior depend on browser support and available storage.

## Project structure

```text
studyos/
├── public/          # Branding and PWA icons
├── src/
│   ├── components/  # Navigation, notifications and error handling
│   ├── hooks/       # Storage, date and timer hooks
│   ├── lib/         # Analytics, GPA, validation and backup utilities
│   ├── pages/       # Eight workspace modules
│   ├── types/       # TypeScript data models
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Privacy and backups

Workspace data stays in the browser's local storage; there is no application backend or account synchronization. Local storage and exported JSON backups are not encrypted by StudyOS. Hosting providers may independently collect access logs. Keep backups private and export them regularly from Settings. Clearing browser data can remove your workspace. Different browser profiles and origins (including development and preview ports) have separate data.

## Known limitations

- No cloud sync or multi-user collaboration; simultaneous tabs may overwrite each other's changes.
- Unfinished focus sessions are not preserved across reloads.
- Invalid stored data is protected from automatic overwrite, but recovery may require manual intervention. Corrupted backups may be rejected.
- Backup restoration validates records and attempts rollback on write failure; it is not an atomic transaction. Partial backups merge matching keys.
- GPA results depend on your institution's grading rules and are not official transcripts.
- Manual feature checks, lint and production builds have been performed; comprehensive automated tests and accessibility audits have not been completed.
- Four moderate development dependency audit findings remain; see [SECURITY.md](SECURITY.md).

## Contributing

Suggestions, bug reports and contributions are welcome once the repository is public. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before submitting changes.

## Version history

See [CHANGELOG.md](CHANGELOG.md). Version 1.0.0 is prepared locally; public release and deployment are pending.

## License

[MIT](LICENSE) — Copyright (c) 2026 Dipansu Baskota.

Built for students, by a student.

## Live Demo

[Launch StudyOS](https://studyos-murex-three.vercel.app/)

StudyOS is freely accessible online and can be installed
as a Progressive Web App on supported devices.

