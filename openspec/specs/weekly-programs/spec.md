# weekly-programs Specification

## Purpose

Presents recurring weekly Gurudwara programs and community educational activities at `/services/weekly-programs`, including Sunday Deewan, Langar Seva, Khalsa School, Gurmat Music Classes, and Special Programs.

## Requirements

### Requirement: Recurring Weekly Programs Display

The system SHALL render `WeeklyProgramsComponent` (`src/app/pages/weekly-programs/weekly-programs.component.ts`) at `/services/weekly-programs` with `<app-page-hero>`, four program cards (`Sunday Deewan`, `Khalsa School`, `Gurmat Music Classes`, `Special Programs`), a volunteer contact email link for Khalsa School, and a bottom `Contact Us` CTA linking to `/contact`.

#### Scenario: Visitor views weekly programs
- **WHEN** a user navigates to `/services/weekly-programs`
- **THEN** the page displays program schedules, curriculum/grade details, and links to `/contact` and `mailto:ssricva@gmail.com`

### Requirement: Settings-Driven Localized Weekly Programs

The system SHALL render Weekly Programs hero/cards/notices/CTAs via locale keys, schedules from `AppSettingsService.schedules()`, volunteer coordinator contact from `AppSettingsService.volunteer()`, and general contact links/emails from `ContactInfoService`, using shared primitives, localized accessible labels, `aria-hidden` decorative icons, and clean heading hierarchy.

#### Scenario: Programs render from settings without data bugs
- **WHEN** a visitor opens `/services/weekly-programs`
- **THEN** Sunday Deewan/Gurmat Music/Khalsa School schedules come from settings (consistent timings), the Khalsa School volunteer email displays the actual configured address without `sssricva` typo, all 41 decorative icons are `aria-hidden="true"`, headings/ARIA/notices/CTA labels are localized, and component CSS contains no duplicated global `.heading-2`, local unused `.list-item`, or raw color utilities

#### Scenario: Settings resolve after initial render
- **WHEN** `AppSettingsService` resolves after `WeeklyProgramsComponent` initializes
- **THEN** signals update the rendered schedule/volunteer/contact details reactively without reloading

### Requirement: Weekly Program Time Separators Use Hyphens

The system SHALL separate weekly program schedule times from their labels with a standard hyphen dash (`-`) instead of an em dash.

#### Scenario: Weekly program schedules render
- **WHEN** the weekly program schedule lists render
- **THEN** each time/label pair is displayed as `{{time}} - {{label}}` with no em dash

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/weekly-programs/weekly-programs.component.html:11-313`: All decorative FontAwesome `<i class="fa-solid ...">` icons (41 occurrences) lack `aria-hidden="true"`.

### Hardcoded / Duplicated Styles
- `src/app/pages/weekly-programs/weekly-programs.component.css:5-11`: `.heading-2` duplicates and slightly overrides global `.heading-2` in `src/styles.css:296-301`.
- `src/app/pages/weekly-programs/weekly-programs.component.css:18-28`: `.special-programs-grid` defines a local 3-column grid instead of a shared layout utility in `src/styles/`.
- `src/app/pages/weekly-programs/weekly-programs.component.html`: Repeats inline Tailwind card, gradient header (`h2.heading-2.text-white` overridden by `src/styles.css:725`), icon-circle (`bg-gray-100/10`), and color classes (`text-orange-600 dark:text-orange-400`, `text-gray-600 dark:text-gray-300`, `text-gray-800 dark:text-white`).

### Hardcoded Temple Details
- `src/app/pages/weekly-programs/weekly-programs.component.html:5`: Hardcodes `"Gurudwara Singh Sabha"` in `aria-label`.
- `src/app/pages/weekly-programs/weekly-programs.component.html:22-42,90-102,237`: All recurring schedule timings (`Sunday Deewan`, `Morning Program`, `Langar Seva`, `Khalsa School`, `Gurmat Music Classes`) are hardcoded in HTML rather than driven by Settings.
- `src/app/pages/weekly-programs/weekly-programs.component.html:187-201`: Volunteer coordinator name (`Sandeep Kaur`) and email (`ssricva@gmail.com`) are hardcoded instead of coming from Settings / `ContactInfoService`.

### Hardcoded UI Strings & i18n
- `src/app/pages/weekly-programs/weekly-programs.component.html:1-315`: All hero copy, `aria-label`, card titles, schedule descriptions, grade levels, curriculum points, notice text, and CTA labels are hardcoded English.

### Loading / Empty / Error States & Bugs
- `src/app/pages/weekly-programs/weekly-programs.component.html:188-190`: **Display typo bug** - `<a href="mailto:ssricva@gmail.com">sssricva&commat;gmail.com</a>` displays three `s`'s (`sssricva@gmail.com`) while linking to `ssricva@gmail.com`.
- `src/app/pages/weekly-programs/weekly-programs.component.html:90,98,102`: **Schedule inconsistency** - Lists Khalsa School `Class Time: 11:00 AM - 12:00 PM` alongside `Assembly & Announcements: 12:45 PM` (after class ends).
- `src/app/pages/weekly-programs/weekly-programs.component.ts:1,9` & `.css:13-16`: Unused `CommonModule` import and unused `.list-item` CSS rule.
