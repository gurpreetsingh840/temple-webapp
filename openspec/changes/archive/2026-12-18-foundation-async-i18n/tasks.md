# Tasks

## 1. Core Locale Infrastructure

- [x] 1.1 Create `src/app/core/i18n/locale-loader.ts` with `LocaleLoader`, `LOCALE_LOADER`, `DEFAULT_LOCALE`, and `JsonLocaleLoader` fetching `/assets/i18n/{locale}.json`.
- [x] 1.2 Create `src/app/core/i18n/locale.service.ts` with signals, deduplicated async loading, fallback/key resolution, `instant(key, params)`, `formatDate`, and `formatNumber`.
- [x] 1.3 Create standalone `TranslatePipe` in `src/app/shared/pipes/translate.pipe.ts`.

## 2. Initialization and Assets

- [x] 2.1 Update `src/app/app.config.ts` to load the default locale during app initialization alongside settings without rejecting bootstrap on failure.
- [x] 2.2 Create `public/assets/i18n/en.json` with shared shell/common keys and define the namespace convention.

## 3. Tests and Verification

- [x] 3.1 Add unit tests for locale loading, custom `LOCALE_LOADER`, error fallback, interpolation, locale-aware formatting, and `TranslatePipe`.
- [x] 3.2 Verify `npx tsc --noEmit`, Karma unit tests, development/production builds, and `openspec validate foundation-async-i18n --strict`.
