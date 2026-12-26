# Proposal: Polish UI Alignment, Typography, Events Cards, and Contact Form Visibility

## Why

User review of the migrated site surfaced several visual regressions and unfinished UI:

- Event cards show a "Directions to ..." link on every event because the venue fallback is resolved eagerly, cluttering cards and crowding the Add-to-Calendar control.
- Page containers, the events column, header navigation, home hero, gallery, and footer use inconsistent max widths and side gutters, so the header/menu and page content do not share a left alignment edge; the mobile drawer also centers/indents its links at tablet widths.
- Headings use the decorative Fraunces serif and body copy uses Manrope; users asked for a more legible, smooth, widely used typeface.
- The Contact "Send Us a Message" inquiry form is not ready for production and must be hidden until it is enabled deliberately.

## What Changes

- **In Scope**:
  - Remove the per-card `.event-location` directions link from event cards and delete the now-dead component/service Google Maps URL helper and unused locale key; keep settings-backed venue resolution for calendar exports.
  - Unify content width and gutters through the shared `--content-max-width` token across header navigation, page containers, events page, gallery, home hero rails, and footer; left-align the mobile navigation drawer with the shared content gutter.
  - Normalize event card spacing after removing the directions link so the Add-to-Calendar control sits cleanly on its own action row aligned with the details column.
  - Replace Fraunces/Manrope/Noto Serif Gurmukhi with a widely used, smooth, high-legibility sans-serif family stack (Inter for body and display headings; Noto Sans Gurmukhi for Gurmukhi glyphs) in `src/styles/tokens.css` and `src/index.html`, including system font fallbacks.
  - Add a `contactInquiryForm` feature flag (default `false`) to `AppSettings.features` and `public/assets/config/app-settings.json`; hide the Contact inquiry form card unless the flag is enabled, while retaining the existing accessible form implementation and tests behind the flag.
  - Update unit tests for settings flag defaults/overrides and contact form visibility/behavior, and keep all existing tests passing.
- **Out of Scope**:
  - Submitting inquiries to a backend or adding a new contact delivery integration.
  - Redesigning page layouts, cards, colors, or dark/light themes beyond alignment, typography, and the specified removals.
  - Changing calendar export behavior or removing venue fallback data from `EventsService`.
  - Adding new languages or a visible language switcher.

## Capabilities

- `events`: remove per-event directions links while preserving settings-backed venue location for calendar exports and all existing event behaviors.
- `contact`: gate the "Send Us a Message" inquiry form behind the settings `contactInquiryForm` feature flag (default hidden); retain the accessible form behavior when enabled.
- `settings-config`: add typed `contactInquiryForm` feature flag with safe default `false` and JSON configuration.
- `common-styles`: standardize shared container width/gutter alignment and switch shared typography tokens to the widely used Inter/Noto Sans Gurmukhi stack with system fallbacks.
- `app-shell-navigation`: align desktop header navigation and mobile drawer content to the shared content edges/gutters.

All changes align with `openspec/architecture.md`: shared tokens/primitives remain in `src/styles/`, feature visibility is settings-driven, no new hardcoded user-facing copy is introduced, and ADA/WCAG 2.1 AA focus/target/contrast/reduced-motion behavior is preserved.

## Impact

- **Common Styles**: `src/styles/tokens.css` font tokens and content width usage; `src/styles/layout.css` consistent container gutters; component styles consume `var(--content-max-width)` and same gutters; remove unused `.event-location` CSS. No raw colors introduced in component CSS.
- **Settings Schema**: `FeatureFlags.contactInquiryForm: boolean` added to `src/app/core/models/app-settings.model.ts`, `DEFAULT_APP_SETTINGS.features.contactInquiryForm = false`, and `public/assets/config/app-settings.json`.
- **i18n Locale Keys**: remove unused `events.directionsTo` from `public/assets/i18n/en.json`; retain `contact.inquiry*` keys for the feature-flagged form.
- **ADA / WCAG 2.1 AA**: maintain 44×44px targets, keyboard/focus behavior, aria labels, reduced-motion guards, and light/dark contrast; hiding the inquiry form removes unreachable/incomplete UI from the default page; font update preserves readable sizing/contrast and system fallbacks.
