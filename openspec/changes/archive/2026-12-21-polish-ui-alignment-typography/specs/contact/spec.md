## MODIFIED Requirements

### Requirement: Accessible Localized Contact Page and Inquiry Form

The system SHALL render contact address/phone/email, directions, quick links, support/donation block, management directory, social heading, and feature-flagged inquiry form copy via locale keys and settings, with correct icons/notices, shared styles, and an accessible local inquiry form that is hidden by default unless `AppSettings.features.contactInquiryForm` is `true`.

#### Scenario: Contact links are semantic and consistent
- **WHEN** contact cards render
- **THEN** all decorative icons are `aria-hidden="true"`, `tel:`/`mailto:` links use normalized hrefs and do not show external-tab icons, directions links include `(opens in new tab)` notice, the support section renders a single heading with donation button `[showTitle]="false"` (no duplicate heading/text), and CSS uses shared primitives with no unmapped Tailwind colors

#### Scenario: Inquiry form is hidden by default
- **WHEN** a visitor opens `/contact` and `features.contactInquiryForm` is absent or `false`
- **THEN** the "Send Us a Message" inquiry `<article>` and its form controls are not rendered in the DOM, while contact information, management directory, support block, and social links remain rendered

#### Scenario: Inquiry form is enabled by settings
- **WHEN** resolved settings set `features.contactInquiryForm` to `true`
- **THEN** the localized inquiry form card renders with labels, `aria-required`, validation errors, focus management, and live status as specified below

#### Scenario: Visitor submits invalid inquiry form
- **WHEN** the enabled inquiry form is submitted with missing/invalid name, email, or message
- **THEN** each invalid field has `aria-invalid="true"`, `aria-describedby` pointing to a localized error message, inline error text, and focus moves to the first invalid field

#### Scenario: Visitor submits valid inquiry form
- **WHEN** the enabled inquiry form is completed with valid name, email, phone (optional), and message fields and submitted
- **THEN** the form displays a localized success status in a `role="status"` live region, resets, and remains fully keyboard/touch accessible with labels and `aria-required`
