# Spec Delta

## MODIFIED Requirements

### Requirement: Primary Contact Information and Quick Links
The system SHALL render `ContactComponent` (`src/app/pages/contact/contact.component.ts`) at `/contact` displaying address, Google Maps directions URL, an available `tel:` link, and `mailto:` link from `ContactInfoService`, quick links to `/about`, `/services/religious-services`, and `/services/weekly-programs`, and `<app-donation-button context="contact" />`.

#### Scenario: Visitor accesses primary contact details
- **WHEN** a user navigates to `/contact` and settings provide contact details
- **THEN** the Contact Information card displays the Gurudwara address, directions link (`target="_blank"`), email link, quick route links, and donation/contribution widget; a phone link is displayed only when its configured value is nonblank

#### Scenario: Visitor accesses primary contact details without a phone number
- **WHEN** a user navigates to `/contact` and the configured phone value is missing, null, empty, or whitespace-only
- **THEN** the phone-specific row, including its label, icon, displayed value, and `tel:` link, is omitted while the address, directions, email, quick links, and donation/contribution widget remain visible

### Requirement: Management Directory and Social Channels
The system SHALL render a `"Management & Sevadars"` card from `AppSettingsService.management()` entries with localized role labels and names, normalized `tel:` links for entries with nonblank phone numbers, and a `"Connect With Us"` card embedding `<app-social-links location="contact_page">`.

#### Scenario: Visitor views sevadars and social links
- **WHEN** a user views `/contact` with management entries from resolved settings
- **THEN** each entry displays its localized role and name, displays a normalized `tel:` link only for a nonblank phone number, and active social links from `SocialLinksComponent`

#### Scenario: Visitor views sevadars without configured phone numbers
- **WHEN** a user views `/contact` and a management entry's phone value is missing, null, empty, or whitespace-only
- **THEN** that entry retains its localized role and name but omits its phone icon and link, while the management directory and social links remain visible

### Requirement: Accessible Localized Contact Page and Inquiry Form
The system SHALL render contact address, available phone, email, directions, quick links, support/donation block, management directory, social heading, and feature-flagged inquiry form copy via locale keys and settings, with correct icons/notices, shared styles, and an accessible local inquiry form that is hidden by default unless `AppSettings.features.contactInquiryForm` is `true`.

#### Scenario: Contact links are semantic and consistent
- **WHEN** contact cards render with available contact values
- **THEN** all decorative icons are `aria-hidden="true"`, `tel:`/`mailto:` links use normalized hrefs and do not show external-tab icons, directions links include `(opens in new tab)` notice, the support section renders a single heading with donation button `[showTitle]="false"` (no duplicate heading/text), and CSS uses shared primitives with no unmapped Tailwind colors

#### Scenario: Unavailable phone content is omitted accessibly
- **WHEN** a primary or management phone value is missing, null, empty, or whitespace-only
- **THEN** no phone label, decorative phone icon, empty displayed value, or unusable `tel:` link is present for that value, and all remaining content stays navigable and localized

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
