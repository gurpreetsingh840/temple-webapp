# religious-services Specification

## Purpose

Presents Sikh religious ceremony overviews at `/services/religious-services` with fragment deep-linking and dedicated detail pages at `/services/akhand-path`, `/services/sehaj-path`, `/services/sukhmani-sahib`, `/services/anand-karaj`, and `/services/antim-ardas-ceremony`.

## Requirements

### Requirement: Religious Services Overview and Fragment Navigation

The system SHALL render `ReligiousServicesComponent` (`src/app/pages/religious-services/religious-services.component.ts`) at `/services/religious-services` displaying five summary cards (`#akhand-path`, `#sehaj-path`, `#sukhmani-sahib`, `#anand-karaj`, `#antim-ardas`) each linking via `"Read More"` to its detail route, plus a `"Book a Service"` card showing `ContactInfoService.phone` and `ContactInfoService.email`, and smooth-scroll to matching URL fragments in `ngAfterViewInit()`.

#### Scenario: User visits overview with a URL fragment
- **WHEN** the user navigates to `/services/religious-services#<fragment>`
- **THEN** `ReligiousServicesComponent` scrolls smoothly to the DOM element matching `<fragment>`

### Requirement: Individual Ceremony Detail Pages

The system SHALL lazy-load `AkhandPathComponent`, `SehajPathComponent`, `SukhmaniSahibComponent`, `AnandKarajComponent`, and `AntimArdasCeremonyComponent` under `/services/*`, rendering `<app-page-hero>`, a `.service-detail-layout` card containing a quote callout, prose, and two-column detail lists, and a sticky `<aside class="service-inquiry">` linking to `/contact` (with `SukhmaniSahibComponent` also rendering an inline `Book a Service` block from `ContactInfoService`).

#### Scenario: Visitor reads a ceremony page and follows inquiry CTA
- **WHEN** a visitor opens any ceremony detail route
- **THEN** the page displays the ceremony's details and a `"Contact the Gurudwara"` link to `/contact`

### Requirement: Localized Settings-Driven Services and Ceremony Pages

The system SHALL render the Religious Services overview and all five ceremony detail pages using locale keys for all copy/ARIA/repeated links, `ContactInfoService` settings-derived booking phone/email, `aria-hidden="true"` decorative icons, shared styles/primitives, and a reusable shared ceremony detail layout component.

#### Scenario: Overview cards and booking block
- **WHEN** a visitor views `/services/religious-services`
- **THEN** five service cards render with localized titles/prose/lists and `"Read More"` links whose accessible names include the service title, `"Book a Service"` uses an `<h2>`, booking phone/email derive from settings with localized labels, and icons/SVGs are `aria-hidden="true"`

#### Scenario: Ceremony pages share layout and feed fragment focus
- **WHEN** a visitor opens any `/services/*` ceremony detail route or navigates with `#fragment`
- **THEN** the page uses the shared reusable ceremony detail layout/styles, localized hero/quote/prose/lists/inquiry sidebar with a `"Contact the Gurudwara"` link to `/contact`, and fragment navigation scrolls to the target with `tabindex="-1"` focus transfer and unsubscribes on destroy

#### Scenario: Settings-driven booking contact
- **WHEN** settings resolve with updated phone or email
- **THEN** Soul/religious services booking links display the updated settings-derived contact values

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/religious-services/religious-services.component.html:11-411` and all 5 detail HTML templates: All decorative header `<svg>`s and FontAwesome `<i class="fa-solid ...">` icons lack `aria-hidden="true"`.
- `src/app/pages/religious-services/religious-services.component.html:84-86,161-163,236-238,312-314,389-390`: Five links share identical text `"Read More"` without service-specific `aria-label` or `.sr-only` context (WCAG 2.4.4).
- `src/app/pages/religious-services/religious-services.component.html:397`: `"Book a Service"` uses `<h3>` at the top section level instead of `<h2>` (sibling to the 5 service `<h2>` cards), skipping heading level `<h2>`.
- `src/app/pages/religious-services/religious-services.component.ts:19-26`: Fragment scrolling calls `scrollIntoView()` without transferring focus (`tabindex="-1"` + `.focus()`), leaving keyboard focus at the top of the document.

### Hardcoded / Duplicated Styles
- `src/app/pages/religious-services/` & all 5 detail pages: Repeat identical Tailwind wrapper classes (`card mb-8 bg-white dark:bg-gray-800`, `card-gradient`, `h2.heading-2.text-white`, `bg-orange-50 dark:bg-gray-700/50`, `text-orange-600 dark:text-orange-400`, `text-gray-600 dark:text-gray-300`, `text-primary-600 dark:text-primary-400`).
- `akhand-path`, `sehaj-path`, `sukhmani-sahib`, `anand-karaj`, `antim-ardas-ceremony`: Pass `class="bg-gradient-to-r from-orange-600 to-orange-400"` on `<app-page-hero>`, which is masked by `.page-hero` styles; subheading/padding classes diverge (`text-xl font-bold` + `p-8` in Akhand/Sehaj Path vs `text-lg font-semibold` + `p-6` in the other three).
- `src/app/pages/religious-services/religious-services.component.css`: Empty 0-byte stylesheet file.

### Hardcoded Temple Details
- `src/app/shared/services/contact-info.service.ts:20-28`: Booking phone and email displayed on `ReligiousServicesComponent` and `SukhmaniSahibComponent` come from hardcoded fields in `ContactInfoService` rather than `AppSettingsService`.

### Hardcoded UI Strings & i18n
- All 6 templates (`religious-services`, `akhand-path`, `sehaj-path`, `sukhmani-sahib`, `anand-karaj`, `antim-ardas-ceremony`) hardcode 100% of hero titles/descriptions, `aria-label`s, quote callouts, prose paragraphs, list subheadings/bullets, `"Read More"`, `"Book a Service"`, and `<aside class="service-inquiry">` text in English.

### Loading / Empty / Error States & Bugs
- `src/app/pages/religious-services/religious-services.component.ts:19-26`: `route.fragment` subscription is not cleaned up on component destroy (`takeUntilDestroyed` / `unsubscribe`).
- Five ceremony detail pages duplicate the same structural layout markup (hero + quote + 2-column `.card-list-container` + sticky `<aside class="service-inquiry">`) instead of sharing a reusable UI layout component.
