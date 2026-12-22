# Design: Foundation Async i18n

## Context

`openspec/architecture.md` requires 100% keyed user-facing strings loaded asynchronously through a swappable loader token. No i18n layer exists yet.

## Goals / Non-Goals

**Goals:**
- Provide a `core/i18n` boundary with `JsonLocaleLoader` default and `LOCALE_LOADER` injection token for API/backend replacement.
- Expose reactive locale state via Angular signals so templates and TypeScript consumers update when translations load or the locale changes.
- Keep English as a fallback dictionary and never block bootstrap if locale loading fails.

**Non-Goals:**
- Translating every feature page in this change.
- Adding a language switcher control.

## Decisions

1. **Locale loader abstraction**
   - `LocaleLoader.loadLocale(locale): Promise<Record<string, unknown>>`.
   - `JsonLocaleLoader` fetches `/assets/i18n/${locale}.json` via `HttpClient`.
   - `LOCALE_LOADER` defaults to `JsonLocaleLoader` via root factory and can be overridden in `app.config.ts` or tests.

2. **Nested key resolution and interpolation**
   - Locale files use nested JSON; keys are dotted paths (e.g. `nav.home`).
   - Missing keys fall back to English, then to the key itself.
   - `{{param}}` placeholders are replaced from the optional params record.

3. **Reactive pipe**
   - `TranslatePipe` is standalone and impure so it re-evaluates when `LocaleService` signals change.
   - Components import `TranslatePipe` directly (standalone architecture).

4. **Initialization**
   - `provideAppInitializer` loads settings and the default locale concurrently; failures are caught so the app still renders with fallback defaults.

## CSS / Settings / i18n Impact

- **Common Styles**: None.
- **AppSettings Schema**: None.
- **Locale Namespaces**: top-level namespaces `meta`, `common`, `nav`, `footer`, `banner`, `loader`, `a11y`, and page namespaces added by feature changes.
- **ADA**: All ARIA/accessible-name strings can be translated through keys; fallback prevents empty labels.

## ADA Verification Checklist

- [ ] Translated ARIA labels resolve through `TranslatePipe` or `LocaleService.instant`.
- [ ] Failed locale fetch renders fallback messages instead of blank labels.
- [ ] Locale-aware date formatting uses the active `LocaleService.locale()` value.
