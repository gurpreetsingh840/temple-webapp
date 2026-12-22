# about Specification

## Purpose

Presents background information about the Gurudwara at `/about`, covering the meaning and purpose of a Gurudwara Sahib, core spiritual and community functions, visiting etiquette/guidelines, and community social links.

## Requirements

### Requirement: Gurudwara Overview and Visiting Guidelines

The system SHALL render `AboutComponent` (`src/app/pages/about/about.component.ts`) at `/about` with a `<app-page-hero>` header followed by four content cards: `"What is Gurudwara Sahib?"`, `"Core Functions"`, `"Visiting Guidelines"`, and `"Connect With Us"` embedding `<app-social-links location="about_page">`.

#### Scenario: Visitor views About page
- **WHEN** a user navigates to `/about`
- **THEN** the page displays the hero title `"About Us"`, the four informational cards with two-column feature/guideline lists, and active social links from `SocialLinksComponent`

### Requirement: Accessible Localized About Content

The system SHALL render About page hero/card copy, list headings/items, and ARIA labels via locale keys with temple name from settings, using semantic shared card/gradient/list primitives and `aria-hidden="true"` on all decorative icons/SVGs.

#### Scenario: About page renders settings-driven localized content
- **WHEN** a visitor opens `/about`
- **THEN** the hero description/section label use `AppSettingsService` temple identity and locale keys, four cards use shared `.page-card`/`.card-gradient-header`/`.feature-list` primitives, all 26 FontAwesome icons and inline SVGs are `aria-hidden="true"`, and no hardcoded English copy, raw Tailwind colors, or duplicated `.card-list-container h3` style remains

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/about/about.component.html:11-15,155-159` and lines `34–221`: Inline decorative `<svg>` elements and all 26 FontAwesome `<i class="fa-solid ...">` icons lack `aria-hidden="true"`.
- `src/app/pages/about/about.component.html:10,93,154,220`: `.icon-circle bg-gray-100/10` paired with `text-white/90` and `h2.heading-2.text-white` relies on global `styles.css:725-731` overrides; `.bg-gray-100/10` has low contrast against light `.card-gradient` (`#f2ede4`–`#e2ddd5`).

### Hardcoded / Duplicated Styles
- `src/app/pages/about/about.component.css:13-15`: `.card-list-container h3 { color: var(--heading-color); }` duplicates `src/styles.css:145-158`.
- `src/app/pages/about/about.component.html:8,91,152,218`: Repeats `card mb-8 bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden`, `card-gradient p-6 flex items-center`, `heading-2 text-white`, and unmapped Tailwind color classes (`text-orange-600 dark:text-orange-400`, `text-gray-600 dark:text-gray-300`, `text-gray-800 dark:text-white`, `bg-gray-100/10`, `text-white/90`) that belong in shared CSS primitives.

### Hardcoded Temple Details
- `src/app/pages/about/about.component.html:2,5`: Hardcodes `"Gurudwara Singh Sabha Richmond"` in the hero description and section `aria-label`.

### Hardcoded UI Strings & i18n
- `src/app/pages/about/about.component.html:1-225`: All hero copy, section `aria-label`, card headings, subheadings, prose paragraphs, and 18 list items are hardcoded English strings with no locale keys.

### Loading / Empty / Error States & Bugs
- Static presentation component; social link loading/error handling gaps are inherited from `SocialLinksComponent`.
