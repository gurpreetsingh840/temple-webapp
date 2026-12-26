# Spec Delta: donations

## MODIFIED Requirements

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
