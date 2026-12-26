# Spec Delta

## MODIFIED Requirements

### Requirement: Global Footer
The system SHALL render `FooterComponent` (`src/app/shared/components/footer/footer.component.ts`) with temple branding, `<app-contact-info>` displaying a phone line only when a nonblank number is configured, weekly hours summary, `Explore` and `Programs & services` navigation links, `<app-donation-button context="footer" [showTitle]="false">`, copyright year, and `<app-social-links location="footer" />`.

#### Scenario: Footer initializes settings for social links
- **WHEN** `FooterComponent.ngOnInit()` runs
- **THEN** it awaits `AppSettingsService.loadSettings()` and displays footer navigation, donation status, and social links

#### Scenario: Footer phone is unavailable
- **WHEN** settings provide a missing, null, empty, or whitespace-only phone value
- **THEN** the shared footer contact area omits the phone icon, displayed value, and `tel:` link while retaining temple branding, address, email, directions, weekly hours, navigation, donation status, and social links
