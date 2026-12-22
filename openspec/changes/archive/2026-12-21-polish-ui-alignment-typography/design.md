# Design: Polish UI Alignment, Typography, Events Cards, and Contact Form Visibility

## Context

The previous roadmap migration completed accessibility, settings, and i18n coverage, but left visual inconsistencies from legacy page-specific widths and introduced a per-event directions link via the settings venue fallback. This change keeps the architecture boundaries in `openspec/architecture.md` intact (`core/models`, `core/config`, `src/styles/`, shared UI primitives) and focuses on visual polish and settings-driven visibility.

## Goals / Non-Goals

**Goals:**
- One consistent horizontal content edge for header, main pages, events, gallery, home sections, and footer.
- Clean event cards without directions links; calendar exports still receive the settings-backed venue location.
- Modern, smooth, widely used typography with reliable local/system fallback and no decorative serif mismatch.
- Contact inquiry form hidden by default and controlled by `AppSettings.features.contactInquiryForm`.

**Non-Goals:**
- Sending inquiry data to a backend.
- Changing theme palettes, card visual language, routes, or event calendar pipeline.
- Adding a CMS or new settings data source.

## Decisions

1. **Shared horizontal rhythm**
   - Keep `--content-max-width: 76rem` in `src/styles/tokens.css` as the single container width. Add explicit gutter handling in `src/styles/layout.css` (`width: min(100% - 2rem, var(--content-max-width))` at default, `100% - 1.25rem` at `<= 640px`).
   - Update `.site-nav`, `.footer-main`, `.footer-bottom`, `.home-hero-content`, `.visit-rail-inner`, `.gallery-page`, `.events-content`, and `.page-container` to use `var(--content-max-width)` and matching gutters rather than local 72rem/80rem/76rem literals.
   - Mobile navigation drawer uses `padding: 1.25rem max(1rem, calc((100vw - var(--content-max-width)) / 2))` at `<= 1120px` and `padding-inline: 0.625rem` at `<= 640px` so menu rows share the same left edge as page content instead of being centered by the old 32rem calculation.
   - Event card action: after removing `.event-location`, `.calendar-dropdown` becomes a clean standalone left-aligned action row in the details column.

2. **Events cleanup**
   - Remove `.event-location` markup from `events.component.html` and its CSS from `events.component.css`.
   - Remove `getGoogleMapsUrl()` from `EventsComponent` and `EventsService` (unused after deletion). Keep `getEventLocation()` because `generateCalendarLinks()` uses it for calendar LOCATION fields and Google/Outlook links.
   - Remove the now-unused `events.directionsTo` key from `public/assets/i18n/en.json`.

3. **Typography**
   - Update `src/styles/tokens.css`:
     - `--font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;`
     - `--font-display: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;`
     - `--font-gurmukhi: 'Noto Sans Gurmukhi', 'Inter', system-ui, sans-serif;`
   - Update `src/index.html` Google Fonts link to load Inter (`wght@400..800`) and Noto Sans Gurmukhi (`wght@500;700`) with `display=swap`.
   - Keep semantic heading weight/sizing and body line-height; adjust display weights only if needed for Inter legibility. Remove unused Inter features if not beneficial.

4. **Feature-flag gating contact inquiry**
   - Extend `FeatureFlags` in `src/app/core/models/app-settings.model.ts` with `contactInquiryForm: boolean`.
   - Add `contactInquiryForm: false` to `DEFAULT_APP_SETTINGS.features` and `public/assets/config/app-settings.json`.
   - In `ContactComponent`, expose `showInquiryForm` (computed from `settings.features()['contactInquiryForm'] === true`) and wrap the inquiry `<article class="page-card contact-form-card">` in `@if (showInquiryForm())`.
   - Retain form controls, validators, methods, locale keys, and tests; add tests proving default-hidden behavior and enabled behavior (validation, status, focus).

## CSS / Settings / i18n Impact

- **Common Styles**: `src/styles/tokens.css`, `src/styles/layout.css`, `src/styles/base.css` (if font smoothing/fallback alignment needed). Component CSS updates only widths/gutters/event action spacing; no hardcoded colors.
- **AppSettings Schema**: `features.contactInquiryForm` boolean defaulting to `false`; mergeWithDefaults naturally supplies default when JSON omits it.
- **Locale Namespaces**: remove `events.directionsTo`; all other `events.*` and `contact.inquiry*` keys unchanged.
- **Target boundaries**:
  - `src/app/core/models/app-settings.model.ts` - typed feature flag.
  - `src/app/pages/events/events.*`, `src/app/pages/events/events.service.ts` - events card cleanup.
  - `src/app/pages/contact/contact.*` - feature-flag visibility.
  - `src/styles/*`, `src/index.html`, component CSS/templates - alignment and typography.
  - `src/app/shared/components/header/header.component.css`, `footer.component.css`, `src/app/pages/home/home.component.css`, `image-gallery.component.css` - token-based container alignment.

## ADA Verification Checklist

- [ ] Inquiry form hidden by default has no focusable controls, labels, or headings in the DOM; when enabled, all previous keyboard/focus/error/status behavior remains intact.
- [ ] No event directions links remain; calendar controls remain 44×44px, keyboard-operable, with `aria-expanded`/`role="menu"` and new-tab notices.
- [ ] Mobile drawer left-aligned, focus-trapped, labelled, close button/Escape restoration unchanged.
- [ ] Container alignment preserves responsive gutters so content never overflows or touches viewport edges at 320px–1680px.
- [ ] Inter and Noto Sans Gurmukhi fonts have system fallbacks and maintain light/dark AA contrast; no layout clipping from font metrics.
- [ ] Reduced-motion and theme behavior unchanged; no hardcoded colors added.
- [ ] Existing local tests cover contact flag default/enabled paths and settings flag merge/default behavior.
