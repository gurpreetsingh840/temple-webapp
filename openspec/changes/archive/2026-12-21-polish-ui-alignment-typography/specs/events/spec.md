## ADDED Requirements

### Requirement: Event Cards Omit Directions Links

The system SHALL NOT render Google Maps directions links or venue location links inside event cards on `/events`, while continuing to resolve settings-backed venue locations for calendar exports.

#### Scenario: Event cards render without directions links
- **WHEN** the Events page renders event cards for any month
- **THEN** no `.event-location` element or `events.directionsTo` link is rendered inside event cards, and each card's actions contain only the Add-to-Calendar control

#### Scenario: Calendar exports still use configured venue location
- **WHEN** an event without an explicit `location` generates Google Calendar, Outlook, or `.ics` links
- **THEN** `EventsService.getEventLocation()` still supplies the settings-backed temple address for calendar `LOCATION`/location parameters

## MODIFIED Requirements

### Requirement: Accessible Localized Events Page and Async Navigation Initialization

The system SHALL localize all Events page copy/ARIA/category/provider/date labels via locale keys and `LocaleService`, use shared date-badge/token primitives without hardcoded colors, remove unused fields/methods, and initialize month scrolling/IntersectionObserver after both HTTP data and view initialization regardless of load duration.

#### Scenario: Events load slower than view init
- **WHEN** `EventsComponent` view initializes before `getGroupedEvents()` resolves after any delay
- **THEN** once data arrives the component scrolls to the current month and observes month sections exactly once without racing a fixed timeout

#### Scenario: Repeated controls announce context and new tabs
- **WHEN** event cards render calendar links and read-more toggles
- **THEN** external calendar links announce `(opens in new tab)`, toggles include the event title in their accessible name, date badges use shared `.gregorian-date` tokens, event cards render no directions links, and loading/error/empty states use appropriate live regions
