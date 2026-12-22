# Proposal: Foundation Settings Service

## Why

Temple operational details (name, address, phone, email, management/sevadars, weekly schedules, and repository links) are currently scattered across `ContactInfoService`, `app.routes.ts`, and page templates, while `AppSettings` has two divergent interfaces and `DonationButtonComponent` / `BannerService` suffer from async startup race conditions against `AppSettingsService`. Establishing a unified, backend-swappable `core/config` settings layer eliminates duplication and prepares the application for API-driven configuration.

## What Changes

- **In Scope**:
  - Define canonical typed `AppSettings` models in `src/app/core/models/app-settings.model.ts` (re-exported by `src/app/shared/models/app-settings.model.ts` for backwards compatibility) covering `temple`, `contact`, `management`, `schedules`, `donation`, `banners`, `firebase`, `socialLinks`, and `features`.
  - Introduce `SettingsDataSource` injection token and `JsonSettingsDataSource` default implementation in `src/app/core/config/settings-data-source.ts`, swappable to a REST API adapter via `app.config.ts` with zero consumer changes.
  - Implement signal-based `AppSettingsService` in `src/app/core/config/app-settings.service.ts` (re-exported by `src/app/shared/services/app-settings.service.ts`) with safe deep-merged defaults, deduplicated initialization, and graceful fallback on load failure.
  - Expand `public/assets/config/app-settings.json` with current temple identity, contact details, management/sevadars roster, weekly schedules, and GitHub link.
  - Update `ContactInfoService` to derive address, phone, email, maps URL, and normalized `tel:` hrefs reactively from `AppSettingsService`.
  - Fix async initialization race conditions in `DonationButtonComponent` (reactive signal binding) and `BannerService` (await `AppSettingsService.loadSettings()` before reading `banners` config).
  - Add unit tests for `AppSettingsService`, `SettingsDataSource` swapping, `ContactInfoService`, `DonationButtonComponent`, and `BannerService`.
- **Out of Scope**:
  - Replacing hardcoded strings and timings in feature HTML templates (`HomeComponent`, `FooterComponent`, `WeeklyProgramsComponent`, `ContactComponent`) and introducing `LocaleService` (handled in change #3 and changes #4–#10).

## Capabilities

### New Capabilities
- `settings-config`: Centralized, typed, reactive application configuration loaded through a swappable `SettingsDataSource` abstraction for all temple identity, contact, directory, schedule, link, and feature-flag settings.

### Modified Capabilities
- `donations`: Require `DonationButtonComponent` to react to asynchronous `AppSettingsService` updates rather than reading `donationSettings` once in the constructor.
- `announcements`: Require `BannerService` to await settings initialization before evaluating `banners.cacheTimeoutSeconds` and `banners.dataUrl`.

## Impact

- **Common Styles**: None.
- **Settings Schema (`core/models`, `core/config`, `public/assets/config/app-settings.json`)**: Unifies and expands `AppSettings` and provides `SETTINGS_DATA_SOURCE` + `JsonSettingsDataSource`.
- **i18n Locale Keys**: None (role labels and schedule display strings will be paired with locale keys in changes #3–#10).
- **ADA / WCAG 2.1 AA Compliance**: Eliminates silent startup failures and normalizes `tel:` href generation via `ContactInfoService.getTelHref()`.
