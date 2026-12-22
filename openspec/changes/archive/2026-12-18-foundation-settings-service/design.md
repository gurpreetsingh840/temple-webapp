# Design: Foundation Settings Service

## Context

See [proposal.md](proposal.md). Currently:
- `src/app/shared/models/app-settings.model.ts` defines `{ donation }` while `src/app/shared/services/app-settings.service.ts` defines a second `AppSettings` interface `{ donation, banners, firebase, socialLinks }`.
- `ContactInfoService` hardcodes street, city, state, zip, phone, and email.
- `DonationButtonComponent` reads `getDonationSettings()` synchronously in `constructor()`, locking onto fallback values if settings have not resolved yet.
- `BannerService.loadBanners()` runs in `constructor()` without awaiting `AppSettingsService.loadSettings()`, reading fallback `cacheTimeoutSeconds: 3600` instead of `18000`.

## Goals / Non-Goals

**Goals:**
- Align configuration code with `openspec/architecture.md` boundaries: `core/models/` and `core/config/`.
- Provide `SETTINGS_DATA_SOURCE` (`InjectionToken<SettingsDataSource>`) + `JsonSettingsDataSource` so switching from `/assets/config/app-settings.json` to a backend API requires only changing the DI provider in `app.config.ts`.
- Expose Angular `signal`s from `AppSettingsService` with deep-merged typed defaults and backwards-compatible re-exports from `src/app/shared/` until feature migrations complete.
- Fix the async race conditions in `DonationButtonComponent`, `BannerService`, and `ContactInfoService`.

**Non-Goals:**
- Translating settings-backed strings via `LocaleService` (handled in change #3 `foundation-async-i18n` and subsequent feature changes #4–#10).
- Modifying `HeaderComponent`, `FooterComponent`, `HomeComponent`, `WeeklyProgramsComponent`, or `ContactComponent` templates (handled in #4–#10).

## Decisions

1. **Injection Token `SETTINGS_DATA_SOURCE` with `JsonSettingsDataSource` Default**
   - *Decision*: Define `SettingsDataSource` interface (`loadSettings(): Promise<Partial<AppSettings>>`) and `SETTINGS_DATA_SOURCE` `InjectionToken` with `providedIn` fallback via `inject(HttpClient)` or explicit registration in `app.config.ts`.
   - *Rationale*: Keeps `AppSettingsService` completely decoupled from asset file paths and makes testing and future API integration trivial.

2. **Signal-Based State + Synchronous Getter Compatibility**
   - *Decision*: `AppSettingsService` holds `private readonly settingsSignal = signal<AppSettings>(DEFAULT_APP_SETTINGS)`, `readonly loaded = signal(false)`, `readonly loadError = signal<unknown>(null)`, and computed/readonly selectors (`temple`, `contact`, `management`, `schedules`, `donation`, `banners`, `socialLinks`, `firebase`), while keeping `settings`, `banners`, `get(key)`, `getDonationSettings()`, and `getFirebaseConfig()` getters reading from `settingsSignal()`.
   - *Rationale*: Existing callers work with zero breakage while reactive consumers (`DonationButtonComponent`, `ContactInfoService`) automatically update when settings resolve.

3. **Graceful `provideAppInitializer` Handling**
   - *Decision*: `AppSettingsService.loadSettings()` catches errors, logs them, sets `loadError`, and falls back to `DEFAULT_APP_SETTINGS` instead of rejecting bootstrap with `reject(false)` (which leaves a blank screen if `app-settings.json` is temporarily unreachable).

4. **CSS / Styling & i18n / ADA Impact**
   - **Common Styles (`src/styles/`)**: No CSS changes.
   - **AppSettings Schema (`core/models/app-settings.model.ts`)**: Adds `TempleSettings`, `ContactSettings`, `ManagementMember`, `ScheduleSettings`, `FeatureFlags`, and `DEFAULT_APP_SETTINGS`.
   - **LocaleService**: Deferred to change #3 (`foundation-async-i18n`); `role` and schedule labels include stable IDs (`sewadar-in-chief`, `head-granthi`, etc.) so i18n can look up keys by ID later.

## ADA Verification Checklist

- [ ] `ContactInfoService.getTelHref()` normalizes digits so `tel:` links remain valid for screen readers and mobile dialers.
- [ ] `DonationButtonComponent` preserves accessible link/button semantics while switching from static field to `computed()` signal.
- [ ] Bootstrap does not hang on `#initial-loader` if settings fetch fails.

## Risks / Trade-offs

- **Legacy `src/app/shared/` import paths** → Keep thin re-export shims at `src/app/shared/models/app-settings.model.ts` and `src/app/shared/services/app-settings.service.ts` until all components migrate to `core/`.
- **`scripts/inject-meta-tags.js` dependency on `app-settings.json`** → Keep `socialLinks.facebook` at the same JSON path so `prebuild` continues working unchanged.
