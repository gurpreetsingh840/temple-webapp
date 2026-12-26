# Design: Fix Calendar Dropdown Overlay and Remove Em Dashes

## Context

The Events card uses the shared `appReveal` directive, whose `.reveal.is-visible` state sets the CSS individual `translate: 0 0` property. Any fixed-position descendant inside a translated element uses that element as its containing block. The `.calendar-backdrop` (`position: fixed; inset: 0`) therefore sizes to the event card instead of the viewport and paints a translucent dark layer over the card when the Add-to-Calendar menu opens. The component already listens for document clicks and Escape to dismiss the menu, so the backdrop is unnecessary.

## Goals / Non-Goals

**Goals:**
- Opening Add-to-Calendar shows only the dropdown menu; event cards keep their normal appearance.
- Preserve existing menu styling, accessibility semantics, keyboard navigation, focus restoration, and outside-click/Escape dismissal.
- Replace all user-facing em dashes with standard hyphen dashes.

**Non-Goals:**
- Changing the dropdown's visual design or link providers.
- Changing event card layout, shadows, or reveal motion.
- Altering copy wording beyond punctuation.

## Decisions

1. **Remove the backdrop overlay**
   - Delete the `.calendar-backdrop` button from `events.component.html`.
   - Delete `.calendar-backdrop` rules from `events.component.css` and unused `--calendar-backdrop` declarations from `src/styles/themes.css`.
   - Rely on the existing `@HostListener('document:click')` handler to close the menu on outside clicks, and existing Escape handling/focus restoration. The `calendar-open` card z-index remains so the dropdown stacks above adjacent cards.

2. **Hyphen punctuation**
   - Replace `-` with ` - ` in `public/assets/i18n/en.json` strings.
   - Replace `<strong>{{ entry.time }}</strong> - {{ entry.label }}` with `<strong>{{ entry.time }}</strong> - {{ entry.label }}` in all three weekly program schedule lists.
   - Update the contact spec fixture success text to match the locale copy.

## CSS / Settings / i18n Impact

- **Common Styles**: Remove `--calendar-backdrop` tokens from `src/styles/themes.css`; no new tokens/colors.
- **AppSettings**: No changes.
- **Locale Namespaces**: `home.heroDescription`, `home.visit.sundayLink`, `home.visit.langarLink`, `contact.success`, and the service inquiry success key in `public/assets/i18n/en.json` use hyphen dashes.
- **Target boundaries**: `src/app/pages/events/events.component.{html,css}`, `src/styles/themes.css`, `public/assets/i18n/en.json`, `src/app/pages/weekly-programs/weekly-programs.component.html`, `src/app/pages/contact/contact.component.spec.ts`.

## ADA Verification Checklist

- [ ] Add-to-Calendar trigger remains 44px and keyboard operable with `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls`.
- [ ] Menu retains `role="menu"`/`menuitem`, Arrow/Home/End/Escape navigation, focus restoration, and outside-click dismissal.
- [ ] No backdrop element is rendered, so no extra focus/click layer covers card content; card contrast remains unchanged in light and dark themes.
- [ ] Hyphen replacements preserve readable spacing and localization interpolation.
