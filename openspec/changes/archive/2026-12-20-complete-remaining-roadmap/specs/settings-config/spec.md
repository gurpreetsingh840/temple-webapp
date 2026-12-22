# Spec Delta: settings-config

## MODIFIED Requirements

### Requirement: Unified Temple Configuration and Contact Derivation

The system SHALL store temple identity, address, phone, email, Google Maps base URL, volunteer coordinator, management/sevadars directory, weekly schedules (including Gurmat Music), social links, gallery manifest URL, banner settings, donation flags, and Firebase options in `AppSettings`, and `ContactInfoService` SHALL derive address, phone, email, normalized `tel:` hrefs, and maps URLs from `AppSettingsService`.

#### Scenario: ContactInfoService reflects loaded settings
- **WHEN** `AppSettingsService` loads updated temple contact details
- **THEN** `ContactInfoService` returns the configured address, phone, email, normalized `tel:` href, and driving-directions Google Maps URL

#### Scenario: AppSettingsService exposes expanded settings defaults
- **WHEN** `AppSettingsService` initializes with partial JSON or default settings
- **THEN** `volunteer` (`name`, `email`), `gallery.dataUrl`, and `schedules.gurmatMusic` are present with typed fallback values and merge overrides from the data source

## ADDED Requirements

### Requirement: Settings-Backed Feature Data

The system SHALL derive temple identity, management directory, schedules, volunteer contact, gallery manifest location, event venue fallbacks, and banner/donation feature flags from `AppSettingsService` signals rather than component literals.

#### Scenario: Updated settings update consumers
- **WHEN** settings resolve with modified temple name, volunteer coordinator, gallery URL, or schedules
- **THEN** header, footer, home, about, contact, gallery, weekly programs, religious services, events, and banners reflect the resolved values without source changes
