## ADDED Requirements

### Requirement: Calendar Menu Renders Without Overlay Backdrop

The system SHALL render the Add-to-Calendar menu as a dropdown without a backdrop overlay element or dimming layer over event cards, while preserving the existing dropdown styling, keyboard navigation, Escape/focus restoration, and outside-click dismissal.

#### Scenario: Visitor opens Add to Calendar menu
- **WHEN** the visitor activates the Add to Calendar trigger on an event card
- **THEN** the calendar options menu opens beneath the trigger with no `.calendar-backdrop` element rendered, and the event card keeps its standard background, border, and shadow without an overlay covering it

#### Scenario: Visitor dismisses Add to Calendar menu
- **WHEN** the visitor clicks outside the dropdown or presses Escape
- **THEN** the menu closes, and when dismissed with Escape focus returns to the calendar trigger
