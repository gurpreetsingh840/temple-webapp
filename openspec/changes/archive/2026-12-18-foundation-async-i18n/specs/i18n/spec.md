# Spec Delta: i18n

## ADDED Requirements

### Requirement: Swappable Async Locale Loading

The system SHALL load locale dictionaries asynchronously through an injectable `LOCALE_LOADER` abstraction defaulting to `JsonLocaleLoader` fetching `/assets/i18n/{locale}.json`, deduplicating concurrent loads and recording `loaded` and `loadError` signals.

#### Scenario: Default locale loads from JSON
- **WHEN** `LocaleService.loadLocale('en')` runs with the default loader
- **THEN** it fetches `/assets/i18n/en.json` once, stores the dictionary, and exposes resolved values via `instant()` and `TranslatePipe`

#### Scenario: Custom locale loader is provided
- **WHEN** `LOCALE_LOADER` is overridden with a custom implementation
- **THEN** `LocaleService` loads messages from that implementation without source changes

#### Scenario: Locale fetch fails
- **WHEN** the loader rejects
- **THEN** `LocaleService` records `loadError`, preserves fallback behavior, and resolves rather than blocking bootstrap

### Requirement: Translation Resolution, Interpolation, and Locale Formatting

The system SHALL resolve dotted keys against the active locale, fall back to English then the key itself, interpolate `{{param}}` placeholders, and format dates/numbers using the active locale.

#### Scenario: Missing key falls back to English
- **WHEN** the active locale lacks a key that exists in English
- **THEN** `instant()` returns the English value

#### Scenario: Params interpolate
- **WHEN** a message contains `{{count}}` and params `{ count: 3 }` are passed
- **THEN** the rendered string replaces `{{count}}` with `3`

#### Scenario: Date formatting uses active locale
- **WHEN** `formatDate()` is called
- **THEN** it uses `Intl.DateTimeFormat` with the active `locale` signal value
