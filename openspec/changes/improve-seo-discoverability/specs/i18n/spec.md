## ADDED Requirements

### Requirement: Localized Route SEO Descriptions

The system SHALL define localized `meta.<route>.description` keys alongside `meta.<route>.title` in `public/assets/i18n/en.json` for all primary, service, and not-found routes, interpolating `{{temple}}` where appropriate and avoiding em dash characters (U+2014).

#### Scenario: Every route resolves a localized meta description
- **WHEN** `SeoService` resolves metadata for any configured route in `src/app/app.routes.ts`
- **THEN** `LocaleService` returns a non-empty localized description containing standard hyphen punctuation instead of em dashes
