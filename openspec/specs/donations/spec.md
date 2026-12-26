# donations Specification

## Purpose

Controls online donation and contribution guidance across the footer, contact page, and general contexts via `DonationButtonComponent` and `AppSettingsService` (`donation.enabled` and `donation.paypalLink`).

## Requirements

### Requirement: Feature-Flagged Donation Rendering

The system SHALL render `DonationButtonComponent` (`src/app/shared/components/donation-button/donation-button.component.ts`) reactively from `AppSettingsService` donation signals with context-aware headings/descriptions (`default`, `contact`, `footer`) controlled by `showTitle`, updating automatically when asynchronous settings finish loading.

#### Scenario: Online donations enabled in settings
- **WHEN** `AppSettingsService` resolves with `donation.enabled` set to `true`
- **THEN** `DonationButtonComponent` updates reactively to render an external link to `paypalLink` (`target="_blank" rel="noopener noreferrer"`) labeled `"Donate Now"`

#### Scenario: Online donations disabled in settings
- **WHEN** `donation.enabled` is `false`
- **THEN** `DonationButtonComponent` renders `contactMessage` and, when `context()` is not `'contact'`, a `"Contact Management →"` `routerLink="/contact"` that emits `AnalyticsEvent.CONTACT_MANAGEMENT` on click

#### Scenario: Component initializes before settings load resolves
- **WHEN** `DonationButtonComponent` instantiates before `AppSettingsService.loadSettings()` completes and settings later resolve with `donation.enabled: true`
- **THEN** the rendered view updates reactively to display the PayPal donation link without requiring component re-creation

### Requirement: Accessible Localized Donation Controls

The system SHALL render donation headings, descriptions, external-link notices, and disabled-state links through locale keys using shared button/link primitives, with decorative icons hidden from assistive technology and dead methods removed.

#### Scenario: Donation controls are announced and styled semantically
- **WHEN** `DonationButtonComponent` renders enabled or disabled donation states in any context
- **THEN** headings use shared heading/text classes, the heart icon is `aria-hidden="true"`, the PayPal link announces `(opens in new tab)`, the disabled-state contact link is localized and emits `AnalyticsEvent.CONTACT_MANAGEMENT`, and no unused `openDonationLink` method remains

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/shared/components/donation-button/donation-button.component.html:15`: Decorative `<i class="fa-solid fa-heart mr-2">` lacks `aria-hidden="true"`.
- `src/app/shared/components/donation-button/donation-button.component.html:12-16`: External PayPal link (`target="_blank"`) lacks `(opens in new tab)` announcement for screen readers.

### Hardcoded / Duplicated Styles
- `src/app/shared/components/donation-button/donation-button.component.html:4,7,14,19,23`: Uses hardcoded Tailwind color/button utilities (`text-gray-800 dark:text-white`, `text-gray-600 dark:text-gray-300`, `bg-orange-600 hover:bg-orange-700`, `text-orange-600 dark:text-orange-400`) instead of shared `.btn-primary`, `.heading-3`, `.text-body`, and `.link-base` classes.

### Hardcoded Temple Details
- `src/app/shared/components/donation-button/donation-button.component.ts:24-41`: Support descriptions reference `"Gurudwara"`, `"Sewadar-in-Chief"`, and `"Head Granthi"` rather than configurable settings/roles.

### Hardcoded UI Strings & i18n
- `src/app/shared/components/donation-button/donation-button.component.ts:24-41` & `.html:16,24`: All `supportMessages`, `contactMessage`, `"Donate Now"`, and `"Contact Management →"` are hardcoded English strings.

### Loading / Empty / Error States & Bugs
- `src/app/shared/components/donation-button/donation-button.component.ts:43-45`: **Async race bug** - Reads `this.appSettingsService.getDonationSettings()` synchronously once in `constructor()` without subscribing/reacting to `loadSettings()` completion; if instantiated before `app-settings.json` resolves, it locks onto fallback `{ enabled: false, paypalLink: '' }` and never updates.
- `src/app/shared/components/donation-button/donation-button.component.ts:52-54`: `openDonationLink(paypalLink)` method is dead/unused code.
- `src/app/shared/models/app-settings.model.ts:1-8` vs `src/app/shared/services/app-settings.service.ts:6-20`: Divergent `AppSettings` interface definitions.
