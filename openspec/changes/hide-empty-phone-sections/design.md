# Design

## Context

Primary contact numbers come from `AppSettingsService` through `ContactInfoService`. The phone is rendered independently in Contact, Home, Religious Services, and the shared Contact Info component; the Contact directory also renders per-member phone values. See `proposal.md` and the capability deltas for the user-visible contract.

## Goals / Non-Goals

**Goals:**
- Apply one consistent availability rule to primary and management phone values.
- Omit the full phone-specific UI fragment when its value is unavailable, without suppressing adjacent useful content.
- Preserve existing settings-driven values, localized labels, and valid `tel:` link behavior.

**Non-Goals:**
- Change phone formatting, validation, settings types, contact data, translations, or styles.
- Change the optional phone field in the inquiry form.

## Decisions

- Treat a value as available only when it is a string with at least one non-whitespace character. Check for nullish or non-string values defensively at the availability boundary; do not broaden settings schema changes for this presentation fix.
- Reuse a single phone-availability predicate at the shared `ContactInfoService` boundary for the primary number and member-specific directory values. Keep `ContactInfoService.phone` as the settings-derived value and do not generate a `tel:` href for a phone fragment hidden by the view.
- Guard the smallest phone-specific fragment in each template. The Contact Information row, Home visit action, Religious Services booking link, and footer contact line disappear independently; directory entries retain their names and roles when their own phone is absent. Keep the Contact and booking cards, email links, address, and other page content intact.
- Keep changes in the current `src/app/shared/components` and `src/app/pages` boundaries. These map to the shared UI and feature boundaries described in `openspec/architecture.md`; no changes are needed in `core/config`, `core/i18n`, `core/services`, or the target `features/` migration structure.
- Do not change `AppSettings` schema or locale keys. Existing phone labels are already localized and settings already supply the contact values. No CSS tokens/classes are needed; conditional rendering removes content without changing layout primitives or colors.

## Risks / Trade-offs

- [A phone value containing only punctuation is nonblank but may not be dialable] -> Formatting and validation policy are explicitly out of scope; this change hides missing and whitespace-only values as specified and preserves current handling of configured nonblank values.
- [A guard could accidentally hide adjacent contact content] -> Scope each conditional to only the phone row/link, and verify adjacent address, email, cards, and directory names remain rendered in focused tests.

## Migration Plan

No data migration or deployment ordering is required. Add the availability predicate and template guards, then verify both configured and unavailable values in focused component tests. Rollback consists of reverting the UI guards and helper; settings data remains unchanged.

## ADA Verification Checklist

- Confirm available phone links remain native anchors reachable and operable by keyboard.
- Confirm unavailable phone values leave no empty phone link, label, or decorative phone icon in the accessibility tree.
- Confirm hiding a phone fragment does not move focus unexpectedly or remove focusable adjacent links.
- Confirm remaining localized contact labels, email/directions links, and heading structure remain intact.
- Confirm no CSS/color changes affect light/dark contrast, and no new motion or interactive controls are introduced.
