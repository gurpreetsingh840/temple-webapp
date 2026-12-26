# Spec Delta: settings-config

## Purpose

Provides centralized, strongly-typed application settings loaded asynchronously through a swappable data-source abstraction so temple identity, contact info, leadership directory, schedules, links, and feature flags can migrate from static JSON to a backend API without changing UI components.

## ADDED Requirements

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

The system SHALL store temple identity, address, phone, email, Google Maps base URL, volunteer coordinator, management/sevadars directory, weekly schedules, social links, banner settings, donation flags, and Firebase options in `AppSettings`, and `ContactInfoService` SHALL derive address, phone, email, normalized `tel:` hrefs, and maps URLs from `AppSettingsService`.

#### Scenario: ContactInfoService reflects loaded settings
- **WHEN** `AppSettingsService` loads updated temple contact details
- **THEN** `ContactInfoService` returns the configured address, phone, email, normalized `tel:` href, and driving-directions Google Maps URL
