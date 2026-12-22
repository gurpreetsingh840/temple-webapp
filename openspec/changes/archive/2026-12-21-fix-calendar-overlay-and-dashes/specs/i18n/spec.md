## ADDED Requirements

### Requirement: Locale Copy Uses Hyphen Dashes Instead of Em Dashes

The system SHALL NOT use em dash characters (`-`) in user-facing locale copy or templates, using a standard hyphen dash (`-`) with normal spacing instead.

#### Scenario: Locale dictionary and templates render copy
- **WHEN** any page renders localized copy from `public/assets/i18n/en.json` or schedule templates
- **THEN** no rendered text contains an em dash, and phrases that previously used em dashes render with a standard hyphen dash
