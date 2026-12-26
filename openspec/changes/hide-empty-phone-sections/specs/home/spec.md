# Spec Delta

## MODIFIED Requirements

### Requirement: Settings-Driven Localized Landing Experience
The system SHALL render Home hero, visit rail, welcome, services, upcoming events, mission, visit guide, moments marquee, and visit panel content via settings and locale keys, with an available phone action only when a nonblank phone number is configured, accessible marquee pause/play controls, localized image alt text, shared primitives, loading/error states for upcoming events, and new-tab notices.

#### Scenario: Home renders settings and locale content
- **WHEN** settings and locale resolve and Home renders
- **THEN** temple name/location, weekly timings, address/phone/email, and visit panel details come from settings/`ContactInfoService`; the visit panel phone link is present only for a nonblank configured phone value; all hero/rail/service/mission/guide/marquee/visit copy and ARIA labels use `TranslatePipe`; timings use schedule settings; decorative icons are `aria-hidden="true"`; external directions links include localized new-tab notices; and component CSS contains no raw colors or duplicated shared primitives

#### Scenario: Home omits an unavailable phone action
- **WHEN** settings provide a missing, null, empty, or whitespace-only phone value
- **THEN** the visit panel omits the phone action without leaving a blank link or label, while address, directions, email, schedule details, and the rest of the page remain available

#### Scenario: User pauses or plays marquee motion
- **WHEN** the user activates the localized marquee pause/play control or prefers reduced motion
- **THEN** `.moments-track` animation pauses/resumes with `aria-pressed`/localized label updates, and reduced-motion immediately disables marquee/hero animations

#### Scenario: Upcoming events load, fail, or classify titles
- **WHEN** `EventsService.getEvents()` resolves or errors
- **THEN** Home shows a localized loading indicator/error fallback as appropriate, filters/sorts up to 3 future events, classifies categories using the same shared rules as Events, strips only trailing Nanakshahi parentheticals, localizes month/day/relative labels/category text with `LocaleService`, and uses localized `moments` alt text
