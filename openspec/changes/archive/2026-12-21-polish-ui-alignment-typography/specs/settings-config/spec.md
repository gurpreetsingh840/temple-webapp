## ADDED Requirements

### Requirement: Feature Flag for Contact Inquiry Form

The system SHALL expose a typed `contactInquiryForm` boolean feature flag in `AppSettings.features` with a default value of `false`, overridable through the settings data source JSON, and SHALL use that flag to control rendering of the Contact inquiry form.

#### Scenario: Default settings hide the inquiry form
- **WHEN** settings load from defaults or from partial payloads that omit `features.contactInquiryForm`
- **THEN** `AppSettingsService.features().contactInquiryForm` resolves to `false`

#### Scenario: Settings payload enables the inquiry form
- **WHEN** the settings data source returns `features.contactInquiryForm: true`
- **THEN** `AppSettingsService.features().contactInquiryForm` resolves to `true` and the Contact page renders the inquiry form card
