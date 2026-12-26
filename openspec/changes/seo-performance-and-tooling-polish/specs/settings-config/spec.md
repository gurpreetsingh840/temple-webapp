## MODIFIED Requirements

### Requirement: Unified Temple Configuration and Contact Derivation

The system SHALL store temple identity, SEO defaults, contact details, leadership directory, weekly schedules, social links, gallery manifest URL, banner settings, donation flags, and Firebase options in `AppSettings`, and `ContactInfoService` SHALL derive address, phone, email, normalized `tel:` hrefs, and maps URLs from `AppSettingsService`.

#### Scenario: ContactInfoService reflects loaded settings
- **WHEN** `AppSettingsService` loads updated temple contact details
- **THEN** `ContactInfoService` returns the configured address, phone, email, normalized `tel:` href, and driving-directions Google Maps URL

#### Scenario: AppSettingsService exposes expanded settings defaults
- **WHEN** `AppSettingsService` initializes with partial JSON or default settings
- **THEN** `seo` (including `defaultImageWidth: 1200`, `defaultImageHeight: 630`, `geo`, and Sunday `openingHours`), `volunteer` (`name`, `email`), `gallery.dataUrl`, and `schedules.gurmatMusic` are present with typed fallback values and merge overrides from the data source
