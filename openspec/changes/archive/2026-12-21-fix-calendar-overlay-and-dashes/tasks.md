# Tasks

## 1. Events Calendar Menu

- [x] 1.1 Remove the `.calendar-backdrop` button from `src/app/pages/events/events.component.html`.
- [x] 1.2 Remove `.calendar-backdrop` CSS from `events.component.css` and unused `--calendar-backdrop` tokens from `src/styles/themes.css`.

## 2. Em Dash Replacement

- [x] 2.1 Replace all em dashes in `public/assets/i18n/en.json` with standard hyphen dashes.
- [x] 2.2 Replace em dash separators in `src/app/pages/weekly-programs/weekly-programs.component.html` with `-`.
- [x] 2.3 Update em dash expectations in `src/app/pages/contact/contact.component.spec.ts` to hyphen dashes.

## 3. Verification

- [x] 3.1 Verify no em dashes remain in `src/` or `public/` user-facing copy.
- [x] 3.2 Run `npx tsc --noEmit`, Karma tests, `npm run build`, `npm run build:prod`, and `openspec validate fix-calendar-overlay-and-dashes --strict`.
- [x] 3.3 Confirm in browser that the Add-to-Calendar dropdown opens without dimming/overlaying the event card and keeps its styling.
