# Proposal: Anchor Add-to-Calendar Menu Directly Below Trigger

## Why

The Add-to-Calendar menu currently anchors to the event card's bottom-left corner instead of the trigger button because `.calendar-dropdown` lost `position: relative`. The absolutely positioned `.calendar-options` menu resolves against `.event-card.calendar-open`, so it appears at the bottom of the card rather than directly below the Add-to-Calendar button.

## What Changes

- **In Scope**: Restore `position: relative` on `.calendar-dropdown` so `.calendar-options` (`position: absolute; top: calc(100% + 0.45rem); left: 0`) opens directly beneath the Add-to-Calendar button, left-aligned with the button.
- **Out of Scope**: Changing menu items, trigger styling, card styling, or calendar export behavior.

## Capabilities

- `events`: Add-to-Calendar menu is positioned directly below its trigger button.

## Impact

- **Events**: `src/app/pages/events/events.component.css` adds `position: relative` to `.calendar-dropdown`.
- **ADA / WCAG 2.1 AA**: No behavioral or keyboard/focus changes; menu remains `role="menu"` with existing dismissal and focus behavior.
