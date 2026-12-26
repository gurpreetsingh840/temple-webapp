# Proposal

## Why

When settings contain an empty or unavailable phone number, contact surfaces can still render an empty phone label or a `tel:` link with no usable destination. Hide the phone-specific content consistently so visitors only see actionable contact details.

## What Changes

- Conditionally render primary phone rows and links on Contact, Home, Religious Services, and in the shared Contact Info component used by the footer.
- In the management directory, retain each member's name and role but omit that member's phone link when their number is unavailable.
- Treat missing, null, empty, or whitespace-only phone values as unavailable. Keep surrounding address, email, service booking, and management content visible.
- Leave the optional phone field in the inquiry form unchanged; it is an input, not a displayed contact number.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `contact`: Hide primary phone details and individual directory phone links when unavailable.
- `home`: Omit the visit-panel phone action when unavailable.
- `religious-services`: Omit the booking phone link when unavailable while retaining other booking details.
- `app-shell-navigation`: Hide the shared footer phone line when unavailable.

## Impact

- Affected UI: `ContactComponent`, `HomeComponent`, `ReligiousServicesComponent`, and the shared `ContactInfoComponent` used by `FooterComponent`.
- No settings schema or contact data changes are required; visibility is derived from existing settings values.
- No locale keys or common style changes are expected because the change conditionally omits existing localized labels and links without adding copy or styling.
- Preserve semantic links and keyboard behavior for available phone numbers; no phone-specific accessible content should remain when a number is unavailable.
- The change aligns with `openspec/architecture.md` by keeping contact values settings-driven and preserving WCAG 2.1 AA behavior.
- Out of scope: phone validation/formatting policy, inquiry form behavior, and unrelated contact, footer, or styling issues.
