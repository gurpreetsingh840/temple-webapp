# Tasks

## 1. Core Models, Data Source, and Expanded Settings JSON

- [x] 1.1 Create `src/app/core/models/app-settings.model.ts` with unified `AppSettings` interfaces (`TempleSettings`, `ContactSettings`, `ManagementMember`, `ScheduleSettings`, `DonationSettings`, `BannerSettings`, `FeatureFlags`) and `DEFAULT_APP_SETTINGS`, and update `src/app/shared/models/app-settings.model.ts` to re-export from core.
- [x] 1.2 Create `src/app/core/config/settings-data-source.ts` defining `SettingsDataSource`, `SETTINGS_DATA_SOURCE` injection token, and `JsonSettingsDataSource` fetching `/assets/config/app-settings.json`.
- [x] 1.3 Expand `public/assets/config/app-settings.json` with `temple`, `contact`, `management`, `schedules`, `features`, and `socialLinks.github` while preserving existing `donation`, `banners`, `firebase`, and `socialLinks.facebook` keys (`scripts/inject-meta-tags.js` compatibility).

## 2. Reactive AppSettingsService and Consumer Fixes

- [x] 2.1 Implement signal-based `AppSettingsService` in `src/app/core/config/app-settings.service.ts` (merging partial payloads with `DEFAULT_APP_SETTINGS`, deduplicating `loadSettings()`, recording `loaded`/`loadError` signals) and re-export from `src/app/shared/services/app-settings.service.ts`; update `src/app/app.config.ts` to register `SETTINGS_DATA_SOURCE` and use `core/config/AppSettingsService`.
- [x] 2.2 Update `src/app/shared/services/contact-info.service.ts` to derive `address`, `phone`, `email`, `getFullAddress()`, `getTelHref()`, and `getMapsUrl()` dynamically from `AppSettingsService`.
- [x] 2.3 Update `src/app/shared/components/donation-button/donation-button.component.ts` and `.html` to read `donationSettings` reactively via `computed()` (fixing the constructor async race condition and preserving ADA semantics).
- [x] 2.4 Update `src/app/shared/services/banner.service.ts` so `loadBanners()` awaits `AppSettingsService.loadSettings()` before reading `banners.cacheTimeoutSeconds` and `banners.dataUrl`.

## 3. Unit Tests and Verification

- [x] 3.1 Add unit tests covering `AppSettingsService` (default load, custom `SETTINGS_DATA_SOURCE` injection, fallback on error), `ContactInfoService` (dynamic settings + `getTelHref`), `DonationButtonComponent` (reactive update after async settings load), and `BannerService` (awaiting settings before cache/HTTP check).
- [x] 3.2 Verify zero regressions in common styles (`src/styles/` untouched) and i18n/ADA checks (graceful fallback without hanging `#initial-loader`, valid `tel:` normalization).
- [x] 3.3 Run `npx tsc --noEmit`, `npx prettier --check`, `npx ng build --configuration development`, `npm run build:prod`, `ng test --watch=false --browsers=ChromeHeadless`, and `openspec validate foundation-settings-service --strict`.

## Workflow follow-up

- Archive `foundation-settings-service` and sync `settings-config`, `donations`, and `announcements` specs into `openspec/specs/` once verified.
