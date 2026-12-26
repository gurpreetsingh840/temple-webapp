# Proposal: Foundation Common Styles

## Why

Global styles, design tokens, light/dark theme mappings, and legacy Tailwind color bridges currently live in a single 822-line `src/styles.css`, while several reusable patterns (status/banner tokens, callout quotes, 3-column grids, Gregorian date badges, screen-reader helpers, and card-header icon containers) are duplicated or hardcoded across page and shared component stylesheets. Splitting `src/styles.css` into a structured `src/styles/` architecture establishes the common styling layer required by `openspec/architecture.md` before feature migrations begin.

## What Changes

- **In Scope**:
  - Decompose `src/styles.css` into focused partials under `src/styles/`:
    - `src/styles/tokens.css` (typography, fluid spacing, radii, shadows, easing, z-index scale)
    - `src/styles/themes.css` (semantic light/dark theme variables for `[data-theme='light']` and `[data-theme='dark']`, including new tokens for banners, alerts/errors, callout surfaces, date badges, and social icon contrast)
    - `src/styles/base.css` (base resets, typography, `:focus-visible`, `44×44px` interactive targets, `.skip-link`, `.sr-only`)
    - `src/styles/layout.css` (`.page-container`, `.content-container`, `.section-container`, `.content-narrow`, `.grid-2-cols`, `.grid-3-cols`, `.service-detail-layout`, responsive breakpoints)
    - `src/styles/components.css` (`.card`, `.surface-card`, `.card-gradient`, `.card-list-container`, `.callout-quote`, `.gregorian-date`, `.btn-primary`, `.btn-outline`, `.link-arrow`, `.link-base`, `.icon-circle`, `.pill`, `.section-eyebrow`, `.glass-panel`, `.grain`, `.banner-*`, `.status-alert*`, footer CTA/link primitives, and legacy utility bridge)
    - `src/styles/motion.css` (`.reveal` scroll animation and `@media (prefers-reduced-motion: reduce)` guards)
  - Update `src/styles.css` to serve solely as the composition entrypoint importing Tailwind layers and `src/styles/*` partials.
- **Out of Scope**:
  - Editing individual component/page `.html`, `.ts`, or `.component.css` files (those are handled in subsequent feature/shared-UI roadmap changes).
  - Modifying `AppSettingsService`, `LocaleService`, or route definitions.

## Capabilities

### New Capabilities
- `common-styles`: Provides centralized design tokens, light/dark semantic theme variables, accessible base rules, layout primitives, reusable UI surface/control classes, and reduced-motion rules under `src/styles/` for consumption across the application.

### Modified Capabilities
<!-- None: existing page/component behaviors remain unchanged; legacy utility bridges in src/styles.css are preserved until downstream feature migrations complete. -->

## Impact

- **Common Styles (`src/styles/` & `src/styles.css`)**: Establishes the canonical token and primitive layer without breaking existing selectors or Tailwind utility classes.
- **Settings Schema**: None.
- **i18n Locale Keys**: None.
- **ADA / WCAG 2.1 AA Compliance**: Centralizes `:focus-visible`, `44×44px` minimum touch targets, `.skip-link`, `.sr-only`, `prefers-reduced-motion`, and WCAG AA contrast-checked light/dark semantic tokens for banners, alerts, date badges, and social links.
- **Build & Tooling**: `angular.json` (`src/styles.css`) and PostCSS/Tailwind pipeline must compile all `@import` partials cleanly in dev, prod, and test builds.
