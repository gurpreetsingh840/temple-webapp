# Spec Delta

## MODIFIED Requirements

### Requirement: Religious Services Overview and Fragment Navigation
The system SHALL render five religious service summary cards with detail links and a `"Book a Service"` card with an email link and a phone link only when a nonblank phone number is configured. Fragment navigation SHALL smooth-scroll to the matching service card.

#### Scenario: User visits overview with a URL fragment
- **WHEN** the user navigates to `/services/religious-services#<fragment>` and settings provide contact details
- **THEN** the service overview scrolls smoothly to the matching DOM element and the `"Book a Service"` card displays its email link and displays a phone link only when its configured value is nonblank

#### Scenario: Booking phone is unavailable
- **WHEN** settings provide a missing, null, empty, or whitespace-only phone value
- **THEN** the `"Book a Service"` card omits its phone label, icon, displayed value, and `tel:` link while retaining its heading, descriptive text, and email link

### Requirement: Localized Settings-Driven Services and Ceremony Pages
The system SHALL render the Religious Services overview and all five ceremony detail pages using locale keys for all copy/ARIA/repeated links, `ContactInfoService` settings-derived booking contact values with a phone link only when the configured phone is nonblank, `aria-hidden="true"` decorative icons, shared styles/primitives, and a reusable shared ceremony detail layout component.

#### Scenario: Overview cards and booking block
- **WHEN** a visitor views `/services/religious-services` with available contact values
- **THEN** five service cards render with localized titles/prose/lists and `"Read More"` links whose accessible names include the service title, `"Book a Service"` uses an `<h2>`, booking phone/email derive from settings with localized labels, and icons/SVGs are `aria-hidden="true"`

#### Scenario: Ceremony pages share layout and feed fragment focus
- **WHEN** a visitor opens any `/services/*` ceremony detail route or navigates with `#fragment`
- **THEN** the page uses the shared reusable ceremony detail layout/styles, localized hero/quote/prose/lists/inquiry sidebar with a `"Contact the Gurudwara"` link to `/contact`, and fragment navigation scrolls to the target with `tabindex="-1"` focus transfer and unsubscribes on destroy

#### Scenario: Settings-driven booking contact
- **WHEN** settings resolve with updated phone or email values
- **THEN** the booking email link reflects the configured email and the phone link reflects the configured phone only when that phone value is nonblank

#### Scenario: Booking contact has no available phone
- **WHEN** settings resolve with a missing, null, empty, or whitespace-only phone value and a configured email
- **THEN** the booking phone label, icon, value, and `tel:` link are omitted while the localized email link and all other service content remain available
