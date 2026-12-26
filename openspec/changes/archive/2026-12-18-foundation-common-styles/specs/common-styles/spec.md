# Spec Delta: common-styles

## Purpose

Provides centralized design tokens, light/dark semantic theme variables, accessible base styles, layout containers, reusable UI component primitives, and reduced-motion rules under `src/styles/` for consumption across the application.

## ADDED Requirements

### Requirement: Modular Shared Stylesheet Architecture

The system SHALL organize global styles into focused partials under `src/styles/` (`tokens.css`, `themes.css`, `base.css`, `layout.css`, `components.css`, and `motion.css`) imported by `src/styles.css`.

#### Scenario: Application builds and loads global styles
- **WHEN** the application is built in development, production, or test mode
- **THEN** `src/styles.css` resolves all `src/styles/` partials in order without missing imports or CSS cascade regressions

### Requirement: Light and Dark Semantic Theme Tokens

The system SHALL define semantic CSS custom properties for both `[data-theme='light']` and `[data-theme='dark']` covering surfaces, text, headings, accents, borders, shadows, banners, status alerts, date badges, and footer/social contrast tokens.

#### Scenario: Theme switches between light and dark modes
- **WHEN** `data-theme` changes between `'light'` and `'dark'`
- **THEN** all semantic tokens update so text, surfaces, banners, alerts, date badges, and links maintain WCAG AA contrast

### Requirement: Accessible Base and Motion Primitives

The system SHALL provide global `:focus-visible` outlines, `44×44px` minimum interactive target sizing, `.skip-link`, `.sr-only`, and `@media (prefers-reduced-motion: reduce)` guards disabling non-essential animations and smooth scrolling.

#### Scenario: Reduced-motion preference is enabled
- **WHEN** the user's system matches `(prefers-reduced-motion: reduce)`
- **THEN** scroll-reveal elements are immediately visible without translation and animations/transitions resolve instantaneously

### Requirement: Reusable Layout and Component Primitives

The system SHALL expose shared layout classes (`.page-container`, `.content-container`, `.section-container`, `.grid-2-cols`, `.grid-3-cols`, `.service-detail-layout`) and shared UI primitives (`.card`, `.card-gradient`, `.callout-quote`, `.gregorian-date`, `.btn-primary`, `.btn-outline`, `.link-arrow`, `.link-base`, `.icon-circle`, `.banner-*`, `.status-alert*`) while preserving legacy utility bridges.

#### Scenario: Feature or UI component applies shared primitives
- **WHEN** a component uses shared layout or surface classes without local color overrides
- **THEN** borders, typography, spacing, shadows, and light/dark colors render consistently from `src/styles/`
