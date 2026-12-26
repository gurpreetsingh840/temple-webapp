# Spec Delta: events

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Accessible Localized Events Page and Async Navigation Initialization

The system SHALL localize all Events page copy/ARIA/category/provider/date labels via locale keys and `LocaleService`, use shared date-badge/token primitives without hardcoded colors, remove unused fields/methods, and initialize month scrolling/IntersectionObserver after both HTTP data and view initialization regardless of load duration.

#### Scenario: Events load slower than view init
- **WHEN** `EventsComponent` view initializes before `getGroupedEvents()` resolves after any delay
- **THEN** once data arrives the component scrolls to the current month and observes month sections exactly once without racing a fixed timeout

#### Scenario: Repeated controls announce context and new tabs
- **WHEN** event cards render external directions/calendar links and read-more toggles
- **THEN** external links announce `(opens in new tab)`, toggles include the event title in their accessible name, date badges use shared `.gregorian-date` tokens, and loading/error/empty states use appropriate live regions
