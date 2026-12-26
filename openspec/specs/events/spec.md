# events Specification

## Purpose

Displays the temple events calendar at `/events`, grouping events from `public/assets/data/events.json` into a three-month rolling window (previous, current, next month), supporting category filtering, expandable event descriptions, Google Maps venue links, and Add-to-Calendar exports.

## Requirements

### Requirement: Three-Month Event Loading and Grouping

The system SHALL fetch `assets/data/events.json` via `EventsService.getGroupedEvents()`, filter events within the rolling three-month window (`prevMonth`, `currentMonth`, `nextMonth`) using full `(year, month)` comparison so cross-year events are included, apply settings-backed venue fallback when location is missing, group chronologically by month name, and render `<app-page-loader>` while loading or a localized live-region error banner if loading fails.

#### Scenario: Events load successfully
- **WHEN** `EventsService.getGroupedEvents()` emits grouped events
- **THEN** `EventsComponent` renders month jump pills (`displayedMonths`), localized category filters (`All`, `Gurpurabs`, `Sangrand/Masya`, `Community`), and chronological event cards per month, with localized calendar/Nanakshahi labels and hero without incorrect single-year assumption

#### Scenario: Events fail to load
- **WHEN** `EventsService.getGroupedEvents()` errors
- **THEN** `EventsComponent` sets `isLoading = false` and `loadError = true` and renders the error alert with `role="alert"`

#### Scenario: Cross-year window includes January events
- **WHEN** the current date is in December and `events.json` contains January events of the following year
- **THEN** `getGroupedEvents()` includes November/December of the current year and January of the next year, sorted chronologically

### Requirement: Category Filtering, Description Toggle, and Calendar Export

The system SHALL filter displayed events by localized category IDs, truncate long descriptions with an accessible `"Read more"`/`"Read less"` toggle with item context, extract Nanakshahi date text, and generate localized Google Calendar, Outlook Calendar, and `.ics` download links via `EventsService.generateCalendarLinks()` using locale-aware dates and RFC-compliant all-day/timed calendar formatting.

#### Scenario: User filters events by category
- **WHEN** the user activates a category filter button
- **THEN** `EventsComponent` updates `aria-pressed`, displays only matching months and events, or a localized `role="status"` empty-state message when no events match

#### Scenario: User opens Add to calendar menu
- **WHEN** the user activates `"Add to calendar"` on an event card
- **THEN** `EventsComponent` closes other open dropdowns, displays a `role="menu"` with `menuitem` links for Google, Outlook, and Apple/iCal with localized labels and new-tab notices, supports Arrow/Home/End/`Escape` keyboard navigation returning focus to the trigger, and closes on outside click/backdrop without an extra backdrop tab stop

#### Scenario: All-day and timed calendar exports
- **WHEN** an event has no `timeFrom`/`timeTo` or has timing/location values
- **THEN** all-day events generate `VALUE=DATE` ICS entries with an exclusive next-day DTEND (no UTC timezone shift), timed events generate UTC timestamps, ICS fields are properly escaped, blank LOCATION lines are omitted, and download filenames are event-specific

### Requirement: Accessible Localized Events Page and Async Navigation Initialization

The system SHALL localize all Events page copy/ARIA/category/provider/date labels via locale keys and `LocaleService`, use shared date-badge/token primitives without hardcoded colors, remove unused fields/methods, and initialize month scrolling/IntersectionObserver after both HTTP data and view initialization regardless of load duration.

#### Scenario: Events load slower than view init
- **WHEN** `EventsComponent` view initializes before `getGroupedEvents()` resolves after any delay
- **THEN** once data arrives the component scrolls to the current month and observes month sections exactly once without racing a fixed timeout

#### Scenario: Repeated controls announce context and new tabs
- **WHEN** event cards render calendar links and read-more toggles
- **THEN** external calendar links announce `(opens in new tab)`, toggles include the event title in their accessible name, date badges use shared `.gregorian-date` tokens, event cards render no directions links, and loading/error/empty states use appropriate live regions

### Requirement: Event Cards Omit Directions Links

The system SHALL NOT render Google Maps directions links or venue location links inside event cards on `/events`, while continuing to resolve settings-backed venue locations for calendar exports.

#### Scenario: Event cards render without directions links
- **WHEN** the Events page renders event cards for any month
- **THEN** no `.event-location` element or `events.directionsTo` link is rendered inside event cards, and each card's actions contain only the Add-to-Calendar control

#### Scenario: Calendar exports still use configured venue location
- **WHEN** an event without an explicit `location` generates Google Calendar, Outlook, or `.ics` links
- **THEN** `EventsService.getEventLocation()` still supplies the settings-backed temple address for calendar `LOCATION`/location parameters

### Requirement: Calendar Menu Renders Without Overlay Backdrop

The system SHALL render the Add-to-Calendar menu as a dropdown without a backdrop overlay element or dimming layer over event cards, while preserving the existing dropdown styling, keyboard navigation, Escape/focus restoration, and outside-click dismissal.

#### Scenario: Visitor opens Add to Calendar menu
- **WHEN** the visitor activates the Add to Calendar trigger on an event card
- **THEN** the calendar options menu opens beneath the trigger with no `.calendar-backdrop` element rendered, and the event card keeps its standard background, border, and shadow without an overlay covering it

#### Scenario: Visitor dismisses Add to Calendar menu
- **WHEN** the visitor clicks outside the dropdown or presses Escape
- **THEN** the menu closes, and when dismissed with Escape focus returns to the calendar trigger

### Requirement: Calendar Menu Anchors Directly Below Trigger

The system SHALL position the Add-to-Calendar menu directly beneath its trigger button, left-aligned with the button, rather than at the bottom of the event card.

#### Scenario: Visitor opens Add to Calendar menu
- **WHEN** the visitor activates the Add to Calendar trigger on an event card
- **THEN** the `.calendar-options` menu is anchored to `.calendar-dropdown` directly below the trigger button with its top offset relative to the button and its left edge aligned to the trigger's left edge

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
- `src/app/pages/events/events.service.ts:69-74`: **Cross-year bug** - `eventYear === currentYear && validMonths.includes(eventMonth)` drops January `2027` events during December `2026` (and drops December `2026` events during January `2027`).
- `src/app/pages/events/events.component.ts:51-59`: **Race condition** - `ngAfterViewInit()` checks `if (!this.isLoading)` once after a 100ms timeout; when HTTP loading takes >100ms, `scrollToMonth()` and `setupIntersectionObserver()` never run.
- `src/app/pages/events/events.service.ts:151-196`: **Calendar export bug** - When `timeFrom`/`timeTo` are absent (true for all 42 events), `.toISOString()` shifts local midnight to UTC (producing a 1-hour UTC event instead of an all-day event), `generateICalendarFile()` emits a blank line inside `VEVENT` when `location` is empty (`line 191`) without ICS escaping, and `events.component.html:133` hardcodes `download="event.ics"`.
- `public/assets/data/events.json:13,37,61,103,139,211,253`: Multiple events have mismatched descriptions or duplicate `name` as `desc`.
- `src/app/pages/events/events.component.ts:18,88-94` & `events.service.ts:17`: Unused `events` array, `getFormattedDate()`, `getShortMonth()`, and `showFullDescription`.
- `src/app/pages/events/events.component.ts:22`: Hero title displays `new Date().getFullYear()` even when `events.json` spans multiple years.
