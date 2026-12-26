# Proposal: Foundation Async i18n

## Why

All user-facing copy, ARIA labels, page titles, and dynamic date labels are currently hardcoded in English across templates and TypeScript. The architecture requires server-ready internationalization backed by an async, swappable locale loader and reactive translation primitives so every feature migration can externalize strings consistently.

## What Changes

- **In Scope**:
  - Add `src/app/core/i18n/locale-loader.ts` with `LocaleLoader` interface, `LOCALE_LOADER` injection token, default `JsonLocaleLoader` fetching `/assets/i18n/{locale}.json`, and `DEFAULT_LOCALE = 'en'`.
  - Add signal-based `LocaleService` (`src/app/core/i18n/locale.service.ts`) with deduplicated async `loadLocale(locale)`, `setLocale(locale)`, `loaded`/`loadError` signals, `instant(key, params)` with English fallback and `{{param}}` interpolation, and locale-aware `formatDate`/`formatNumber` helpers.
  - Add standalone `TranslatePipe` (`src/app/shared/pipes/translate.pipe.ts`) resolving keys reactively through `LocaleService`.
  - Load the default locale during `provideAppInitializer` alongside `AppSettingsService` without blocking bootstrap on failure.
  - Seed `public/assets/i18n/en.json` with shared shell keys and document the locale key namespace convention.
  - Add unit tests for `LocaleService`, `JsonLocaleLoader` configuration via token override, fallback/interpolation, and `TranslatePipe`.
- **Out of Scope**:
  - Migrating feature page templates and shared components to locale keys (handled in subsequent roadmap changes).
  - Adding a visible language switcher UI (not required for server-ready key architecture).

## Capabilities

### New Capabilities
- `i18n`: Async, swappable locale loading, reactive translation pipe/service, English fallback, parameter interpolation, and locale-aware formatting.

### Modified Capabilities
- `app-shell-navigation`: Application initialization loads the active locale before bootstrap completes while remaining resilient to locale fetch failure.

## Impact

- **Common Styles**: None.
- **Settings Schema**: None.
- **i18n Locale Keys**: Introduces `public/assets/i18n/en.json` and the `LocaleService`/`TranslatePipe` contract used by all subsequent feature migrations.
- **ADA / WCAG 2.1 AA Compliance**: Enables all visible strings and ARIA labels to be localized; `TranslatePipe` renders fallback keys instead of blank UI if a locale fails to load.
