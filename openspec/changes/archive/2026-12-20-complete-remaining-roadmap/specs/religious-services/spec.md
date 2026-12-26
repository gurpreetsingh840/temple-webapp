# Spec Delta: religious-services

## ADDED Requirements

### Requirement: Localized Settings-Driven Services and Ceremony Pages

The system SHALL render the Religious Services overview and all five ceremony detail pages using locale keys for all copy/ARIA/repeated links, `ContactInfoService` settings-derived booking phone/email, `aria-hidden="true"` decorative icons, shared styles/primitives, and a reusable shared ceremony detail layout component.

#### Scenario: Overview cards and booking block
- **WHEN** a visitor views `/services/religious-services`
- **THEN** five service cards render with localized titles/prose/lists and `"Read More"` links whose accessible names include the service title, `"Book a Service"` uses an `<h2>`, booking phone/email derive from settings with localized labels, and icons/SVGs are `aria-hidden="true"`

#### Scenario: Ceremony pages share layout and feed fragment focus
- **WHEN** a visitor opens any `/services/*` ceremony detail route or navigates with `#fragment`
- **THEN** the page uses the shared reusable ceremony detail layout/styles, localized hero/quote/prose/lists/inquiry sidebar with a `"Contact the Gurudwara"` link to `/contact`, and fragment navigation scrolls to the target with `tabindex="-1"` focus transfer and unsubscribes on destroy

#### Scenario: Settings-driven booking contact
- **WHEN** settings resolve with updated phone or email
- **THEN** Soul/religious services booking links display the updated settings-derived contact values
