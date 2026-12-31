# Tasks

## 1. Validate OpenSpec change and update overrides

- [x] 1.1 Validate this OpenSpec change with `openspec validate fix-dependabot-glob-tar`.
- [x] 1.2 Update `overrides["firebase-tools"].glob` to `14.0.9` and `overrides.tar` to `8.2.3` in `package.json`.
- [x] 1.3 Regenerate `package-lock.json` via `npm install` and verify `npm ls --all glob tar` resolves `glob@14.0.9` (under `firebase-tools`) and `tar@8.2.3`.

## 2. Verify security fixes and project health

- [x] 2.1 Run `npm audit --omit=optional` and confirm all `tar` advisories and both open `glob` advisories (`GHSA-hp5p-9wvv-f553`, `GHSA-c2rc-mfgr-7g6v`) are resolved.
- [x] 2.2 Smoke-test `firebase-tools` (`npx firebase --version`) and review `git diff -- package.json` and lockfile summary to confirm no unrelated upgrades.
- [x] 2.3 Confirm `src/`, `src/styles/`, Settings schema, i18n locale keys, and ADA/WCAG 2.1 AA compliance are untouched.
- [x] 2.4 Run lint (`npx eslint "src/**/*.{ts,html}"`), production build (`npm run build:prod`), and check `openspec validate fix-dependabot-glob-tar`.
- [ ] 2.5 After pushing to `master`, re-check GitHub Dependabot alerts #360, #362, #363, #364, and #365 to confirm they close as fixed.
