# Spec Delta: weekly-programs

## ADDED Requirements

### Requirement: Settings-Driven Localized Weekly Programs

The system SHALL render Weekly Programs hero/cards/notices/CTAs via locale keys, schedules from `AppSettingsService.schedules()`, volunteer coordinator contact from `AppSettingsService.volunteer()`, and general contact links/emails from `ContactInfoService`, using shared primitives, localized accessible labels, `aria-hidden` decorative icons, and clean heading hierarchy.

#### Scenario: Programs render from settings without data bugs
- **WHEN** a visitor opens `/services/weekly-programs`
- **THEN** Sunday Deewan/Gurmat Music/Khalsa School schedules come from settings (consistent timings), the Khalsa School volunteer email displays the actual configured address without `sssricva` typo, all 41 decorative icons are `aria-hidden="true"`, headings/ARIA/notices/CTA labels are localized, and component CSS contains no duplicated global `.heading-2`, local unused `.list-item`, or raw color utilities

#### Scenario: Settings resolve after initial render
- **WHEN** `AppSettingsService` resolves after `WeeklyProgramsComponent` initializes
- **THEN** signals update the rendered schedule/volunteer/contact details reactively without reloading
