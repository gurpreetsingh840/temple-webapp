## ADDED Requirements

### Requirement: Weekly Program Time Separators Use Hyphens

The system SHALL separate weekly program schedule times from their labels with a standard hyphen dash (`-`) instead of an em dash.

#### Scenario: Weekly program schedules render
- **WHEN** the weekly program schedule lists render
- **THEN** each time/label pair is displayed as `{{time}} - {{label}}` with no em dash
