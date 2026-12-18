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

The system SHALL render a `"Management & Sevadars"` card with four hardcoded official entries (Sewadar-in-Chief, Head Granthi, and two Ragis) with `tel:` links, plus a `"Connect With Us"` card embedding `<app-social-links location="contact_page">`.

#### Scenario: Visitor views sevadars and social links
- **WHEN** a user views `/contact`
- **THEN** the page displays all four official `tel:` links and active social links from `SocialLinksComponent`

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
- `src/app/shared/services/contact-info.service.ts:20-28`: Primary address (`6611 Elkhart Road, N. Chesterfield, VA 23235`), phone (`804-514-2506`), and email (`ssricva@gmail.com`) are hardcoded in `ContactInfoService` instead of `AppSettingsService`.
- `src/app/pages/contact/contact.component.html:2,5,122-192`: Temple name and the entire Management & Sevadars roster (`Surinder Singh`, `Balvinder Singh`, `Swaranjit Singh`, `Rajbir Singh`, and their phone numbers) are hardcoded in HTML.

### Hardcoded UI Strings & i18n
- `src/app/pages/contact/contact.component.html:1-208` & `contact-info.component.ts:45`: All hero copy, `aria-label`s, field headings (`Address`, `Phone`, `Email`, `Quick Links`, `Support Our Mission`, `Management & Sevadars`, `Connect With Us`), role titles, and `"Get Directions"` are hardcoded English.

### Loading / Empty / Error States & Bugs
- `src/app/pages/contact/contact.component.html:48,132,149,169,186`: Inconsistent `tel:` href formatting (`tel:804-514-2506` vs `tel:8045142506`).
- `src/app/pages/contact/contact.component.html`: No interactive contact/inquiry form exists (despite `.page-container > .contact-form-card` styling in `src/styles.css:255`).
