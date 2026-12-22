# Tasks

## 1. OpenSpec and Configuration

- [x] 1.1 Add `contactInquiryForm: boolean` to `FeatureFlags` and default `false` in `DEFAULT_APP_SETTINGS.features`; add `"contactInquiryForm": false` to `public/assets/config/app-settings.json`.
- [x] 1.2 Remove unused `events.directionsTo` from `public/assets/i18n/en.json`.

## 2. Common Styles, Typography, and Alignment

- [x] 2.1 Update `src/styles/tokens.css` body/display/Gurmukhi font stacks to Inter/Noto Sans Gurmukhi with system fallbacks; update `src/index.html` Google Fonts links.
- [x] 2.2 Standardize shared container width/gutters in `src/styles/layout.css` around `--content-max-width`.
- [x] 2.3 Align header `.site-nav`, footer `.footer-main`/`.footer-bottom`, home hero/rails, gallery page, events content, and page containers to the same shared container width and gutters; left-align mobile drawer padding at `<=1120px` and `<=640px`.
- [x] 2.4 Verify/fix component alignment issues across Events, Weekly Programs, Religious Services, About, Contact, Gallery, and Home (including event action row after directions removal).

## 3. Events and Contact UI Changes

- [x] 3.1 Remove `.event-location` directions markup/styles from Events and remove unused `getGoogleMapsUrl` component/service helpers; retain `getEventLocation` for calendar exports.
- [x] 3.2 Gate Contact "Send Us a Message" inquiry card behind `AppSettingsService.features().contactInquiryForm` (default false) via computed state in `ContactComponent` and template `@if`; retain form code/keys for later enablement.

## 4. Tests and Verification

- [x] 4.1 Update `contact.component.spec.ts` to verify form hidden by default and validation/status behavior when flag enabled; update settings service spec for `contactInquiryForm` defaults/override.
- [x] 4.2 Run `npx tsc --noEmit`, Karma tests, `npm run build`, `npm run build:prod`, and `openspec validate polish-ui-alignment-typography --strict`.
- [x] 4.3 Confirm browser rendering alignment/typography and hidden contact form; archive/sync specs when complete.
