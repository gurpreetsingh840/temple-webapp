# events Specification

## Purpose

Displays the temple events calendar at `/events`, grouping events from `public/assets/data/events.json` into a three-month rolling window (previous, current, next month), supporting category filtering, expandable event descriptions, Google Maps venue links, and Add-to-Calendar exports.

## Requirements

### Requirement: Three-Month Event Loading and Grouping

The system SHALL fetch `assets/data/events.json` via `EventsService.getGroupedEvents()`, filter events within the three-month window (`prevMonth`, `currentMonth`, `nextMonth`) matching `currentYear`, group them chronologically by month name, and render `<app-page-loader>` while loading or an error banner if loading fails.

#### Scenario: Events load successfully
- **WHEN** `EventsService.getGroupedEvents()` emits grouped events
- **THEN** `EventsComponent` renders month jump pills (`displayedMonths`), category filters (`All`, `Gurpurabs`, `Sangrand/Masya`, `Community`), and chronological event cards per month

#### Scenario: Events fail to load
- **WHEN** `EventsService.getGroupedEvents()` errors
- **THEN** `EventsComponent` sets `isLoading = false` and `loadError = true` and renders the error alert

### Requirement: Category Filtering, Description Toggle, and Calendar Export

The system SHALL filter displayed events by category (`All`, `Gurpurabs`, `Sangrand/Masya`, `Community`), truncate descriptions over 250 characters (150 below `768px`) with a `"Read more"`/`"Read less"` toggle, extract Nanakshahi date text from event names, and generate Google Calendar, Outlook Calendar, and `.ics` download links via `EventsService.generateCalendarLinks()`.

#### Scenario: User filters events by category
- **WHEN** the user activates a category filter button
- **THEN** `EventsComponent` displays only matching months and events, or an empty-state message when no events match

#### Scenario: User opens Add to calendar menu
- **WHEN** the user clicks `"Add to calendar"` on an event card
- **THEN** `EventsComponent` closes any other open calendar dropdown, displays Google Calendar, Outlook Calendar, and Apple Calendar / iCal links, and closes on outside click or backdrop click

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/events/events.component.html:105-139`: `.calendar-options` lacks `role="menu"` / `menuitem` semantics, `Escape` dismissal, and focus management; `.calendar-backdrop` (`lines 107-111`) is a focusable `<button>` placed *before* `.calendar-trigger` in DOM order, creating an unexpected extra tab stop when open.
- `src/app/pages/events/events.component.html:99,125,129`: External `target="_blank"` links (Google Maps, Google Calendar, Outlook) lack `(opens in new tab)` screen-reader notice.
- `src/app/pages/events/events.component.html:10-13,41-43`: Error and empty-state blocks lack `role="alert"` / `role="status"` live-region attributes.

### Hardcoded / Duplicated Styles
- `src/app/pages/events/events.component.css:60,67`: Hardcodes `#fff` and `#0f141e` for active filter pills instead of shared token/button variables.
- `src/app/pages/events/events.component.css:128-129,146`: Hardcodes `linear-gradient(150deg, #24395f, #16233c)`, `#fff`, and `#f3f1ec` on `.gregorian-date`, duplicating `.event-preview-date` in `home.component.css`.
- `src/app/pages/events/events.component.css:105,267,281`: Hardcodes `rgb(15 20 30 / 0.42)` and custom box-shadows instead of `--shadow-soft` / `--shadow-lift`.

### Hardcoded Temple Details
- `src/app/pages/events/events.component.html:12`: Hardcodes `"contact the Gurudwara"` without linking to `/contact` or using temple settings.
- `public/assets/data/events.json`: Omits `location`, `timeFrom`, and `timeTo` on all 42 events instead of defaulting temple venue/timings from Settings.

### Hardcoded UI Strings & i18n
- `src/app/pages/events/events.component.ts:24` & `.html:2-135`: Hero title/description, `aria-label`s, error/empty states, category names, `"Nanakshahi calendar"`, `"Date not listed"`, `"Read more"`/`"Read less"`, `"Add to calendar"`, calendar provider labels, and misspelled `"Nanaksahi Calendar"` (`line 81`) are hardcoded English.
- `src/app/pages/events/events.service.ts:63,71,78,103,108,119,135`: Hardcodes `'default'` browser locale and English `"Until ..."` formatting.
- `public/assets/data/events.json`: All 42 event titles and descriptions are English-only.

### Loading / Empty / Error States & Bugs
- `src/app/pages/events/events.service.ts:69-74`: **Cross-year bug** — `eventYear === currentYear && validMonths.includes(eventMonth)` drops January `2027` events during December `2026` (and drops December `2026` events during January `2027`).
- `src/app/pages/events/events.component.ts:51-59`: **Race condition** — `ngAfterViewInit()` checks `if (!this.isLoading)` once after a 100ms timeout; when HTTP loading takes >100ms, `scrollToMonth()` and `setupIntersectionObserver()` never run.
- `src/app/pages/events/events.service.ts:151-196`: **Calendar export bug** — When `timeFrom`/`timeTo` are absent (true for all 42 events), `.toISOString()` shifts local midnight to UTC (producing a 1-hour UTC event instead of an all-day event), `generateICalendarFile()` emits a blank line inside `VEVENT` when `location` is empty (`line 191`) without ICS escaping, and `events.component.html:133` hardcodes `download="event.ics"`.
- `public/assets/data/events.json:13,37,61,103,139,211,253`: Multiple events have mismatched descriptions or duplicate `name` as `desc`.
- `src/app/pages/events/events.component.ts:18,88-94` & `events.service.ts:17`: Unused `events` array, `getFormattedDate()`, `getShortMonth()`, and `showFullDescription`.
- `src/app/pages/events/events.component.ts:22`: Hero title displays `new Date().getFullYear()` even when `events.json` spans multiple years.
