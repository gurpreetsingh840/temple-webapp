## ADDED Requirements

### Requirement: Gurdwara Hours, Visitor FAQ, and Embedded Map on Contact Page

The system SHALL render a localized **Hours & Visitor Guide** card on `/contact` displaying Sunday program rhythm from `AppSettingsService`, keyboard-accessible native `<details>`/`<summary>` FAQ items, and a lazy-loaded Google Maps iframe derived from the configured address with a descriptive localized `title` and an accessible directions fallback link.

#### Scenario: Visitor views hours, expands FAQ, and sees map embed
- **WHEN** a user navigates to `/contact`
- **THEN** the page displays the Sunday schedule summary from `AppSettingsService`, expandable FAQ disclosures with `>= 44px` hit targets using localized keys and semantic theme variables, and a lazy-loaded map `<iframe>` with a localized `title` attribute and a new-tab directions link
