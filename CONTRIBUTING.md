# Contributing to StudyOS

Thank you for helping improve StudyOS. Beginners are welcome. Please keep discussions respectful and changes focused on student needs.

## Workflow

1. Once the repository is public, check existing issues before opening a new one. Discuss substantial changes first.
2. Fork the repository and clone your fork.
3. Run `npm ci` and `npm run dev`.
4. Create a branch, for example `git switch -c fix/calendar-display`.
5. Make focused changes, following existing TypeScript and React conventions.
6. Run `npm run lint` and `npm run build`. Use `npm run preview` to test production and PWA behavior.
7. Commit with a descriptive message, push your branch and open a pull request explaining the change and tests performed.

## Quality checklist

- Keep the interface responsive, keyboard usable and consistent in both themes.
- Preserve existing data compatibility. Validate imported and persisted data.
- Test affected features, reload persistence, and relevant offline behavior.
- Avoid unnecessary dependencies and document changes to storage schemas.
- Never commit personal workspace backups, credentials or real student records.
- Include reproduction steps and sanitized screenshots for bug reports.
- Report security issues privately as described in SECURITY.md.

By submitting a contribution, you agree to license it under the project's MIT license. Only submit material you have the right to contribute.
