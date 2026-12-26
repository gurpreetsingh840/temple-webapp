# Proposal: Fix Calendar Dropdown Overlay and Remove Em Dashes

## Why

User review of the Events page and site copy surfaced two remaining polish issues:

- Opening the Add-to-Calendar menu renders a dark overlay over the event card because `.calendar-backdrop` is `position: fixed` inside the reveal-translated `.event-card`, which creates a new containing block for fixed descendants. The card appears dimmed and visually changes instead of showing only the dropdown menu.
- User-facing copy contains em dashes (`-`), including weekly program time labels and locale strings. The site should consistently use a standard hyphen dash (`-`) instead.

## What Changes

- **In Scope**:
  - Remove the `.calendar-backdrop` button from the Events card markup and remove its CSS and now-unused `--calendar-backdrop` theme tokens.
  - Keep the existing Add-to-Calendar dropdown styling, menu semantics, keyboard navigation, Escape handling, focus restoration, and outside-click dismissal via the existing document click listener.
  - Replace every em dash in user-facing copy (`public/assets/i18n/en.json`, `src/app/pages/weekly-programs/weekly-programs.component.html`) with a standard hyphen dash `-`, and update affected test fixtures.
- **Out of Scope**:
  - Redesigning the calendar dropdown menu, changing event card styling, or altering calendar export URLs.
  - Changing punctuation other than em dashes or adding new translations.

## Capabilities

- `events`: Add-to-Calendar menu renders without a backdrop overlay and keeps existing dropdown styling and dismissal behavior.
- `i18n`: User-facing locale copy uses standard hyphen dashes instead of em dashes.
- `weekly-programs`: Program time/label separators use standard hyphen dashes instead of em dashes.

All changes align with `openspec/architecture.md`: shared theme tokens remain in `src/styles/`, no hardcoded colors are introduced, accessibility/focus behavior is preserved, and copy changes remain in locale keys where applicable.

## Impact

- **Events**: `src/app/pages/events/events.component.html`, `events.component.css`; `src/styles/themes.css` removes unused `--calendar-backdrop` tokens.
- **i18n**: `public/assets/i18n/en.json` replaces em dashes in home, weekly programs, and contact success copy; `contact.component.spec.ts` fixture updated.
- **Weekly Programs**: `weekly-programs.component.html` replaces three em dash separators with `-`.
- **ADA / WCAG 2.1 AA**: Removing the backdrop removes an extra dismiss surface but preserves document-level outside click dismissal, `role="menu"`/`menuitem`, arrow/Escape keyboard behavior, focus restoration, and 44px targets; card contrast/styling is unchanged.
