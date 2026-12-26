# Spec Delta: donations

## ADDED Requirements

### Requirement: Accessible Localized Donation Controls

The system SHALL render donation headings, descriptions, external-link notices, and disabled-state links through locale keys using shared button/link primitives, with decorative icons hidden from assistive technology and dead methods removed.

#### Scenario: Donation controls are announced and styled semantically
- **WHEN** `DonationButtonComponent` renders enabled or disabled donation states in any context
- **THEN** headings use shared heading/text classes, the heart icon is `aria-hidden="true"`, the PayPal link announces `(opens in new tab)`, the disabled-state contact link is localized and emits `AnalyticsEvent.CONTACT_MANAGEMENT`, and no unused `openDonationLink` method remains
