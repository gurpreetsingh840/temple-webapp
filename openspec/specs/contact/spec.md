# contact Specification

## Purpose

Provides temple contact details, Google Maps driving directions, quick navigation links, contribution options, management and sevadar phone directory, and social links at `/contact`.

## Requirements

### Requirement: Primary Contact Information and Quick Links

The system SHALL render `ContactComponent` (`src/app/pages/contact/contact.component.ts`) at `/contact` displaying address, Google Maps directions URL, `tel:` link, and `mailto:` link from `ContactInfoService`, quick links to `/about`, `/services/religious-services`, and `/services/weekly-programs`, and `<app-donation-button context="contact" />`.

#### Scenario: Visitor accesses primary contact details
- **WHEN** a user navigates to `/contact`
- **THEN** the Contact Information card displays the Gurudwara address, directions link (`target="_blank"`), phone link, email link, quick route links, and the donation/contribution widget

### Requirement: Management Directory and Social Channels

The system SHALL render a `"Management & Sevadars"` card from `AppSettingsService.management()` entries with localized role labels/names and normalized `tel:` links, plus a `"Connect With Us"` card embedding `<app-social-links location="contact_page">`.

#### Scenario: Visitor views sevadars and social links
- **WHEN** a user views `/contact`
- **THEN** the page displays all management entries from resolved settings with normalized `tel:` links and active social links from `SocialLinksComponent`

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

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/pages/contact/contact.component.html:10-200` & `src/app/shared/components/contact-info/contact-info.component.ts:22,31,44`: All 20 FontAwesome icons in `ContactComponent` and 3 in `ContactInfoComponent` lack `aria-hidden="true"`.
- `src/app/pages/contact/contact.component.html:50,65,134,151,171,188`: Places external-link icon `fa-arrow-up-right-from-square` on `tel:` and `mailto:` links that do not open external web tabs.
- `src/app/pages/contact/contact.component.html:31` & `contact-info.component.ts:41`: `Get Directions` links (`target="_blank"`) lack `(opens in new tab)` indication for assistive technologies.
- `src/app/pages/contact/contact.component.html:94-103`: Renders `<h3>Support Our Mission</h3>` and paragraph text, then embeds `<app-donation-button context="contact" />` without `[showTitle]="false"`, producing a duplicate adjacent `<h3>Make a Contribution</h3>` and nearly identical paragraph.
- `src/app/pages/contact/contact.component.html:9,12,112,115,199,202`: `.bg-gray-100/10` + `text-white` relies on `src/styles.css:725-731` overrides; `.bg-gray-100/10` has poor visibility on light `.card-gradient`.

### Hardcoded / Duplicated Styles
- `src/app/pages/contact/contact.component.html:7,101,110,197` & `contact-info.component.ts:58-60`: Duplicates Tailwind card/gradient/color utilities (`bg-white dark:bg-gray-800`, `text-orange-600 dark:text-orange-400`, `text-gray-600 dark:text-gray-300`, `hover:bg-orange-700`, `border-b border-current` instead of `.link-base` / `.btn-primary`).

### Hardcoded Temple Details
- `src/app/shared/services/contact-info.service.ts:20-28`: Primary address (`6611 Elkhart Road, N. Chesterfield, VA 23235`), phone (`804-674-0718`), and email (`ssricva@gmail.com`) are hardcoded in `ContactInfoService` instead of `AppSettingsService`.
- `src/app/pages/contact/contact.component.html:2,5,122-192`: Temple name and the entire Management & Sevadars roster (`Surinder Singh`, `Balvinder Singh`, `Swaranjit Singh`, `Rajbir Singh`, and their phone numbers) are hardcoded in HTML.

### Hardcoded UI Strings & i18n
- `src/app/pages/contact/contact.component.html:1-208` & `contact-info.component.ts:45`: All hero copy, `aria-label`s, field headings (`Address`, `Phone`, `Email`, `Quick Links`, `Support Our Mission`, `Management & Sevadars`, `Connect With Us`), role titles, and `"Get Directions"` are hardcoded English.

### Loading / Empty / Error States & Bugs
- `src/app/pages/contact/contact.component.html:48,132,149,169,186`: Inconsistent `tel:` href formatting (`tel:804-674-0718` vs `tel:8046740718`).
- `src/app/pages/contact/contact.component.html`: No interactive contact/inquiry form exists (despite `.page-container > .contact-form-card` styling in `src/styles.css:255`).
