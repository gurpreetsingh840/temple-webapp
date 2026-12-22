# common-styles Specification

## Purpose

Provides centralized design tokens, light/dark semantic theme variables, accessible base styles, layout containers, reusable UI component primitives, and reduced-motion rules under `src/styles/` for consumption across the application.

## Requirements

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

### Requirement: Migrated Feature Primitives and Token Usage

The system SHALL provide semantic shared classes and light/dark tokens for feature cards, gradient card headers, feature lists/items, info banners, icon badges, form fields/errors, marquee controls, gallery overlays, and banner type variants in `src/styles/`, and migrated component stylesheets SHALL contain only layout/grid/spacing/responsive rules without raw colors or duplicated primitives.

#### Scenario: Feature template uses shared primitives in both themes
- **WHEN** a migrated page renders in `[data-theme='light']` or `[data-theme='dark']`
- **THEN** card surfaces, gradient headers, icons, lists, banners, forms, and controls render from semantic tokens with WCAG AA contrast and no unmapped Tailwind color utilities or transitional bridges

#### Scenario: Reduced motion disables non-essential animation
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** route transitions, dropdown animation, hero motion, marquee scrolling, scroll behavior, and reveal transitions are disabled or instant

### Requirement: Consistent Container Alignment and Legible Typography

The system SHALL align the header navigation, page containers, Events page column, Gallery page, Home content sections, and footer to the shared `--content-max-width` container with matching responsive gutters, left-align the mobile navigation drawer content to the same gutter, and define body/display/Gurmukhi font stacks using widely available smooth sans-serif fonts with system fallbacks.

#### Scenario: Header and page content share a left alignment edge
- **WHEN** any primary page renders at desktop, tablet, or mobile viewport widths
- **THEN** `.site-nav`, `.page-container`, `.events-content`, `.gallery-page`, `.footer-main`, and `.footer-bottom` use `--content-max-width` and matching horizontal gutters so the header/menu and page content align on the same left and right edges without horizontal overflow

#### Scenario: Mobile drawer rows are left aligned
- **WHEN** the mobile navigation drawer opens below `1120px`
- **THEN** its menu rows and controls start at the shared content gutter on the left rather than being indented/centered by a fixed max-width calculation, and remain scrollable with existing focus-trap/keyboard behavior

#### Scenario: Typography uses smooth widely used fonts
- **WHEN** the application loads or fonts are unavailable
- **THEN** `src/index.html` requests Inter and Noto Sans Gurmukhi with `display=swap`, `--font-body` and `--font-display` resolve to Inter followed by system UI fallbacks, headings remain legible in both light and dark themes, and Gurmukhi glyphs use Noto Sans Gurmukhi with fallbacks
