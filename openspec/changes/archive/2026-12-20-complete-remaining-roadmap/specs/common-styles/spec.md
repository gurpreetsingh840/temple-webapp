# Spec Delta: common-styles

## ADDED Requirements

### Requirement: Migrated Feature Primitives and Token Usage

The system SHALL provide semantic shared classes and light/dark tokens for feature cards, gradient card headers, feature lists/items, info banners, icon badges, form fields/errors, marquee controls, gallery overlays, and banner type variants in `src/styles/`, and migrated component stylesheets SHALL contain only layout/grid/spacing/responsive rules without raw colors or duplicated primitives.

#### Scenario: Feature template uses shared primitives in both themes
- **WHEN** a migrated page renders in `[data-theme='light']` or `[data-theme='dark']`
- **THEN** card surfaces, gradient headers, icons, lists, banners, forms, and controls render from semantic tokens with WCAG AA contrast and no unmapped Tailwind color utilities or transitional bridges

#### Scenario: Reduced motion disables non-essential animation
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** route transitions, dropdown animation, hero motion, marquee scrolling, scroll behavior, and reveal transitions are disabled or instant
