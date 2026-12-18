# donations Specification

## Purpose

Controls online donation and contribution guidance across the footer, contact page, and general contexts via `DonationButtonComponent` and `AppSettingsService` (`donation.enabled` and `donation.paypalLink`).

## Requirements

### Requirement: Feature-Flagged Donation Rendering

The system SHALL render `DonationButtonComponent` (`src/app/shared/components/donation-button/donation-button.component.ts`) using `donationSettings = appSettingsService.getDonationSettings()` with context-aware headings/descriptions (`default`, `contact`, `footer`) controlled by `showTitle`.

#### Scenario: Online donations enabled in settings
- **WHEN** `donationSettings.enabled` is `true`
- **THEN** `DonationButtonComponent` renders an external link to `donationSettings.paypalLink` (`target="_blank" rel="noopener noreferrer"`) labeled `"Donate Now"`

#### Scenario: Online donations disabled in settings
- **WHEN** `donationSettings.enabled` is `false`
- **THEN** `DonationButtonComponent` renders `contactMessage` and, when `context()` is not `'contact'`, a `"Contact Management →"` `routerLink="/contact"` that emits `AnalyticsEvent.CONTACT_MANAGEMENT` on click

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
- `src/app/shared/components/donation-button/donation-button.component.ts:43-45`: **Async race bug** — Reads `this.appSettingsService.getDonationSettings()` synchronously once in `constructor()` without subscribing/reacting to `loadSettings()` completion; if instantiated before `app-settings.json` resolves, it locks onto fallback `{ enabled: false, paypalLink: '' }` and never updates.
- `src/app/shared/components/donation-button/donation-button.component.ts:52-54`: `openDonationLink(paypalLink)` method is dead/unused code.
- `src/app/shared/models/app-settings.model.ts:1-8` vs `src/app/shared/services/app-settings.service.ts:6-20`: Divergent `AppSettings` interface definitions.
