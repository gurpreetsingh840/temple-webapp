## ADDED Requirements

### Requirement: Calendar Menu Anchors Directly Below Trigger

The system SHALL position the Add-to-Calendar menu directly beneath its trigger button, left-aligned with the button, rather than at the bottom of the event card.

#### Scenario: Visitor opens Add to Calendar menu
- **WHEN** the visitor activates the Add to Calendar trigger on an event card
- **THEN** the `.calendar-options` menu is anchored to `.calendar-dropdown` directly below the trigger button with its top offset relative to the button and its left edge aligned to the trigger's left edge
