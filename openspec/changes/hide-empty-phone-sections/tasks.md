# Tasks

## 1. Shared Phone Availability and Footer

- [x] 1.1 Add a shared availability predicate for nullable, non-string, empty, and whitespace-only phone values, and verify focused `ContactInfoService` tests pass for both available and unavailable values.
- [x] 1.2 Guard the shared Contact Info phone fragment and verify a focused component test confirms the footer omits only phone content when unavailable while retaining address, email, and directions.
- [x] 1.3 Confirm no shared style/token changes are needed and verify the implementation diff adds no component colors or duplicated styles.

## 2. Page Phone Displays

- [x] 2.1 Guard the Contact primary phone row and each management member phone link, and verify focused Contact component tests cover blank and available values while retaining member names and roles.
- [x] 2.2 Guard the Home visit-panel phone action and Religious Services booking phone link, and verify focused component tests cover unavailable and available values without hiding email or adjacent content.
- [x] 2.3 Confirm no AppSettings schema or data changes are needed and verify the implementation leaves settings interfaces and assets unchanged.
- [x] 2.4 Confirm no locale keys are needed and verify existing localized labels remain tied to the guarded phone fragments.

## 3. Accessibility and Integration Verification

- [x] 3.1 Verify unavailable phone values leave no empty phone labels, icons, or unusable `tel:` links, and available links remain keyboard-accessible with adjacent content present.
- [x] 3.2 Run `openspec validate hide-empty-phone-sections` and attempt `npm run lint`; resolve failures caused by this change and record unrelated lint configuration blockers.
- [x] 3.3 Run the focused component/unit tests, `npm test` where supported, and `npm run build`; confirm all pass with the phone visibility behavior covered.
