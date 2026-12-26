# Spec Delta: contact

## MODIFIED Requirements

### Requirement: Management Directory and Social Channels

The system SHALL render a `"Management & Sevadars"` card from `AppSettingsService.management()` entries with localized role labels/names and normalized `tel:` links, plus a `"Connect With Us"` card embedding `<app-social-links location="contact_page">`.

#### Scenario: Visitor views sevadars and social links
- **WHEN** a user views `/contact`
- **THEN** the page displays all management entries from resolved settings with normalized `tel:` links and active social links from `SocialLinksComponent`

## ADDED Requirements

### Requirement: Accessible Localized Contact Page and Inquiry Form

The system SHALL render contact address/phone/email, directions, quick links, support/donation block, management directory, social heading, and inquiry form copy via locale keys and settings, with correct icons/notices, shared styles, and an accessible local inquiry form.

#### Scenario: Contact links are semantic and consistent
- **WHEN** contact cards render
- **THEN** all decorative icons are `aria-hidden="true"`, `tel:`/`mailto:` links use normalized hrefs and do not show external-tab icons, directions links include `(opens in new tab)` notice, the support section renders a single heading with donation button `[showTitle]="false"` (no duplicate heading/text), and CSS uses shared primitives with no unmapped Tailwind colors

#### Scenario: Visitor submits invalid inquiry form
- **WHEN** the visitor submits the inquiry form with missing/invalid name, email, or message
- **THEN** each invalid field has `aria-invalid="true"`, `aria-describedby` pointing to a localized error message, inline error text, and focus moves to the first invalid field

#### Scenario: Visitor submits valid inquiry form
- **WHEN** the visitor completes valid name, email, phone (optional), and message fields and submits
- **THEN** the form displays a localized success status in a `role="status"` live region, resets, and remains fully keyboard/touch accessible with labels and `aria-required`
