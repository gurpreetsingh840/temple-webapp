# Spec Delta: home

## ADDED Requirements

### Requirement: Settings-Driven Localized Landing Experience

The system SHALL render Home hero, visit rail, welcome, services, upcoming events, mission, visit guide, moments marquee, and visit panel content via settings and locale keys, with accessible marquee pause/play controls, localized image alt text, shared primitives, loading/error states for upcoming events, and new-tab notices.

#### Scenario: Home renders settings and locale content
- **WHEN** settings and locale resolve and Home renders
- **THEN** temple name/location, weekly timings, address/phone/email, and visit panel details come from settings/`ContactInfoService`; all hero/rail/service/mission/guide/marquee/visit copy and ARIA labels use `TranslatePipe`; timings use schedule settings; decorative icons are `aria-hidden="true"`; external directions links include localized new-tab notices; and component CSS contains no raw colors or duplicated shared primitives

#### Scenario: User pauses or plays marquee motion
- **WHEN** the user activates the localized marquee pause/play control or prefers reduced motion
- **THEN** `.moments-track` animation pauses/resumes with `aria-pressed`/localized label updates, and reduced-motion immediately disables marquee/hero animations

#### Scenario: Upcoming events load, fail, or classify titles
- **WHEN** `EventsService.getEvents()` resolves or errors
- **THEN** Home shows a localized loading indicator/error fallback as appropriate, filters/sorts up to 3 future events, classifies categories using the same shared rules as Events, strips only trailing Nanakshahi parentheticals, localizes month/day/relative labels/category text with `LocaleService`, and uses localized `moments` alt text
