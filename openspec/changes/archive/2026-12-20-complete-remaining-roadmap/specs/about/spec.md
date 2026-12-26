# Spec Delta: about

## ADDED Requirements

### Requirement: Accessible Localized About Content

The system SHALL render About page hero/card copy, list headings/items, and ARIA labels via locale keys with temple name from settings, using semantic shared card/gradient/list primitives and `aria-hidden="true"` on all decorative icons/SVGs.

#### Scenario: About page renders settings-driven localized content
- **WHEN** a visitor opens `/about`
- **THEN** the hero description/section label use `AppSettingsService` temple identity and locale keys, four cards use shared `.page-card`/`.card-gradient-header`/`.feature-list` primitives, all 26 FontAwesome icons and inline SVGs are `aria-hidden="true"`, and no hardcoded English copy, raw Tailwind colors, or duplicated `.card-list-container h3` style remains
