# home Specification

## Purpose

Presents the primary landing experience at `/`, introducing the Gurudwara, weekly Sangat schedule, upcoming events preview, core services, mission statement, first-visit etiquette guide, community photo marquee, and location/contact panel.

## Requirements

### Requirement: Landing Sections and Navigation Pathways

The system SHALL render `HomeComponent` (`src/app/pages/home/home.component.ts`) at `/` with hero banner (`home-hero.webp`), visit rail (`Sunday Deewan`, `Langar & Seva`, `Plan your visit`), welcome/heritage section, three service cards, mission section, four `visitEssentials` cards, a 12-image scrolling moments marquee (`moment-01.webp`–`moment-12.webp`), and a visit panel using `ContactInfoService`.

#### Scenario: Visitor navigates from home CTAs and cards
- **WHEN** a visitor activates links on the home page
- **THEN** internal links navigate to `/about`, `/services/weekly-programs`, `/gallery`, `/events`, and `/services/religious-services`, while Directions links open `ContactInfoService.getMapsUrl()` in a new tab and emit `AnalyticsEvent.GET_DIRECTIONS` with `{ location: 'home' }`

### Requirement: Upcoming Events Preview

The system SHALL fetch events from `EventsService.getEvents()` on init, filter events with `date >= today` (local midnight), sort ascending, take up to 3 events, classify each into `'Sangrand' | 'Gurpurab' | 'Community'`, strip trailing parenthetical text from the title, compute relative day labels (`Today`, `Tomorrow`, `In N days`, or weekday), and render the Upcoming Events section when at least one event is returned.

#### Scenario: Upcoming events exist
- **WHEN** `EventsService.getEvents()` resolves with future or today events
- **THEN** `HomeComponent` displays up to 3 `.event-preview-card` links to `/events` showing month, day, category, cleaned title, and relative day label

#### Scenario: Upcoming events fail to load or none remain
- **WHEN** `EventsService.getEvents()` errors or returns no events on or after today
- **THEN** `upcomingEvents` is set to `[]` and the Upcoming Events section is omitted from the DOM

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

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/home/home.component.html:101-108,354-361`: `Get directions` external links (`target="_blank"`) lack `(opens in new tab)` indication for assistive technologies.
- `src/app/pages/home/home.component.css:176,198`: `.hero-meta li` (`rgb(243 241 236 / 0.66)`) and `.hero-scroll` (`rgb(255 255 255 / 0.6)` at `0.62rem`) risk failing WCAG AA contrast over lighter areas of the hero scrim (`0.46`/`0.16` opacity on right).
- `src/app/pages/home/home.component.html:362,381`: Inline `.visit-phone` and `.visit-email` links lack `display: inline-flex; align-items: center;`, so inline boxes may visually fall short of `44×44px` hit target height.
- `src/app/pages/home/home.component.html:324-341` & `home.component.css:743-752`: `.moments-track` loops infinitely (`75s linear infinite`); while wrapped in `aria-hidden="true"` and paused on hover/focus or `prefers-reduced-motion`, there are no focusable controls inside the marquee and no user pause button.

### Hardcoded / Duplicated Styles
- `src/app/pages/home/home.component.css:13,33-34,51-63,114,176,198,211,371`: Contains numerous hardcoded hex/rgba colors (`#0d1422`, `linear-gradient(160deg, #f6e7cb, #e4cfa8)`, etc.) that bypass theme variables and do not adapt to dark mode.
- `src/app/pages/home/home.component.css:538-550`: `.event-preview-date` duplicates `.gregorian-date` from `events.component.css:128-129` without the dark-theme override from `src/styles.css:715-719`.
- `src/app/pages/home/home.component.css:230-240,265-284,460-475,487-510,687-704,789-803`: Re-declares `.icon-circle`, `.link-arrow`, and `.card`/`.surface-card` styles already defined in `src/styles.css`.

### Hardcoded Temple Details
- `src/app/pages/home/home.component.ts:65` & `.html:23-24,119,270`: Temple name and location (`Gurudwara Singh Sabha`, `Richmond, Virginia`, `Gurudwara Singh Sabha Richmond, VA`) are hardcoded.
- `src/app/pages/home/home.component.html:45-46,68,369-379`: Weekly program timings (`Sunday Deewan 10:30 AM – 1:15 PM`, `Guru ka Langar 1:15 PM`, `Khalsa School Sundays · 11:00 AM`) are hardcoded in HTML.
- `src/app/shared/services/contact-info.service.ts:20-28`: Address, phone, and email consumed by `HomeComponent` are hardcoded in `ContactInfoService` rather than loaded from `AppSettingsService`.

### Hardcoded UI Strings & i18n
- `src/app/pages/home/home.component.ts:41-65,77-82,102,120-128`: `visitEssentials` titles/descriptions, `moments` `alt` string, category labels (`Sangrand`, `Gurpurab`, `Community`), `'en-US'` date locale, and relative day strings (`Today`, `Tomorrow`, `In ${days} days`) are hardcoded English.
- `src/app/pages/home/home.component.html:1-384`: All hero text, eyebrows, headings, descriptions, CTAs, `aria-label`s, image `alt`/`figcaption` text, greeting (`Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh`), and schedule labels are hardcoded.

### Loading / Empty / Error States & Bugs
- `src/app/pages/home/home.component.ts:68-73` & `.html:224`: No loading indicator or error fallback for `upcomingEvents`; HTTP errors silently hide the section.
- `src/app/pages/home/home.component.ts:75-83` vs `src/app/pages/events/events.component.ts:108-116`: Category classification diverges (`home` has typo `\bparkash\b` and maps `Puranmashi` -> `Sangrand`, `Shaheedi`/`Janamdin` -> `Gurpurab`, whereas `events` maps those to `Community`).
- `src/app/pages/home/home.component.ts:65` vs `.html:329,336`: `moments[i].alt` is computed in TS then discarded because the template hardcodes `alt=""`.
- `src/app/pages/home/home.component.ts:109-114`: `cleanEventTitle()` strips only the last parenthetical group, which can strip location tags like `(Pakistan)`/`(Amritsar)` or leave secondary parentheticals like `(Guru ka Lahore)`.
