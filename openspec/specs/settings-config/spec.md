# settings-config Specification

## Purpose

Provides centralized, strongly-typed application settings loaded asynchronously through a swappable data-source abstraction so temple identity, contact info, leadership directory, schedules, links, and feature flags can migrate from static JSON to a backend API without changing UI components.

## Requirements

### Requirement: Swappable Settings Data Source

The system SHALL load application settings through an injectable `SETTINGS_DATA_SOURCE` abstraction defaulting to static JSON (`/assets/config/app-settings.json`) and replaceable by a backend API adapter in application providers.

#### Scenario: Default static JSON settings load
- **WHEN** `AppSettingsService` initializes with the default `SETTINGS_DATA_SOURCE`
- **THEN** it fetches `/assets/config/app-settings.json` once, merges it with typed defaults, and exposes reactive signals for settings consumers

#### Scenario: Custom settings data source is provided
- **WHEN** a test or environment overrides `SETTINGS_DATA_SOURCE` with a custom provider
- **THEN** `AppSettingsService` loads settings from that provider without modifying service or component code

#### Scenario: Settings fetch fails
- **WHEN** `SETTINGS_DATA_SOURCE` fails during initialization
- **THEN** `AppSettingsService` records the error state, preserves safe fallback defaults, and does not leave callers blocked

### Requirement: Unified Temple Configuration and Contact Derivation

The system SHALL store temple identity, address, phone, email, Google Maps base URL, volunteer coordinator, management/sevadars directory, weekly schedules (including Gurmat Music), social links, gallery manifest URL, banner settings, donation flags, and Firebase options in `AppSettings`, and `ContactInfoService` SHALL derive address, phone, email, normalized `tel:` hrefs, and maps URLs from `AppSettingsService`.

#### Scenario: ContactInfoService reflects loaded settings
- **WHEN** `AppSettingsService` loads updated temple contact details
- **THEN** `ContactInfoService` returns the configured address, phone, email, normalized `tel:` href, and driving-directions Google Maps URL

#### Scenario: AppSettingsService exposes expanded settings defaults
- **WHEN** `AppSettingsService` initializes with partial JSON or default settings
- **THEN** `volunteer` (`name`, `email`), `gallery.dataUrl`, and `schedules.gurmatMusic` are present with typed fallback values and merge overrides from the data source

### Requirement: Settings-Backed Feature Data

The system SHALL derive temple identity, management directory, schedules, volunteer contact, gallery manifest location, event venue fallbacks, and banner/donation feature flags from `AppSettingsService` signals rather than component literals.

#### Scenario: Updated settings update consumers
- **WHEN** settings resolve with modified temple name, volunteer coordinator, gallery URL, or schedules
- **THEN** header, footer, home, about, contact, gallery, weekly programs, religious services, events, and banners reflect the resolved values without source changes

### Requirement: Feature Flag for Contact Inquiry Form

The system SHALL expose a typed `contactInquiryForm` boolean feature flag in `AppSettings.features` with a default value of `false`, overridable through the settings data source JSON, and SHALL use that flag to control rendering of the Contact inquiry form.

#### Scenario: Default settings hide the inquiry form
- **WHEN** settings load from defaults or from partial payloads that omit `features.contactInquiryForm`
- **THEN** `AppSettingsService.features().contactInquiryForm` resolves to `false`

#### Scenario: Settings payload enables the inquiry form
- **WHEN** the settings data source returns `features.contactInquiryForm: true`
- **THEN** `AppSettingsService.features().contactInquiryForm` resolves to `true` and the Contact page renders the inquiry form card
