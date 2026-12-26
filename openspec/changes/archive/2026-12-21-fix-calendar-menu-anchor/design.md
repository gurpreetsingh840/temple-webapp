# Design: Anchor Add-to-Calendar Menu Directly Below Trigger

## Context

`.calendar-dropdown` wraps the trigger button and the conditional `.calendar-options` menu. `.calendar-options` is absolutely positioned with `top: calc(100% + 0.45rem); left: 0`. Without a positioned ancestor closer than `.event-card.calendar-open` (`position: relative`), the menu anchors to the card's bottom-left edge.

## Decision

Add `position: relative` to `.calendar-dropdown`. Because the dropdown wrapper contains only the trigger in normal flow (the menu is absolutely positioned), its height matches the button, so `top: calc(100% + 0.45rem)` places the menu directly beneath the trigger and `left: 0` aligns it with the button's left edge.

## CSS / Settings / i18n Impact

- **Common Styles**: No token changes; layout-only component CSS adjustment.
- **AppSettings / i18n**: None.
- **Target boundaries**: `src/app/pages/events/events.component.css`.
