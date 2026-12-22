# Proposal: Complete Remaining Roadmap Migrations

## Why

The shared foundation (common styles, settings service, async i18n) is in place, but every feature page and shared shell control still contains hardcoded temple details, English-only copy, unmapped Tailwind color utilities, missing accessible names/live regions, keyboard traps, focus restoration gaps, and known data/race bugs. This change completes roadmap items #4–#10 so the application conforms to `openspec/architecture.md`.

## What Changes

- **In Scope**:
  - Shared shell migration: `AppComponent`, `HeaderComponent`, `FooterComponent`, `BannerComponent`, `ContactInfoComponent`, `DonationButtonComponent`, `PageHeroComponent`, `PageLoaderComponent`, `SocialLinksComponent`, routes, and a new localized 404 route/component.
  - Settings schema expansion: volunteer coordinator and gallery manifest configuration, plus settings-backed schedules and temple identity everywhere.
  - Feature migrations: `about`, `home`, `events` (including service/calendar/ICS fixes), `contact` (including a keyboard-accessible inquiry form), `image-gallery` (manifest loading, loading/error/empty states, focus restoration), `weekly-programs`, and `religious-services` + five ceremony detail pages sharing a reusable detail layout.
  - Locale bundle expansion: all visible copy, ARIA labels, titles, dynamic states, date formatting, and provider labels moved into `public/assets/i18n/en.json`.
  - Shared CSS migration: remove hardcoded colors/duplicated primitives from migrated components; add semantic primitives/tokens in `src/styles/`.
  - Bug fixes: events cross-year window, event loading race, all-day ICS timezone/escaping/blank-line/filename bugs, `home` event title/category bugs, `weekly-programs` email/schedule inconsistencies, unused subscriptions/dead code, global error handler console recursion risk, analytics filename cleanup, banner lazy loading/type styling, banner data refresh, events data description mismatches.
  - Unit tests for new settings fields, event windowing/ICS formatting, gallery manifest states, inquiry form validation, and shell/theme accessible behavior.
- **Out of Scope**:
  - Adding a visible language switcher (server-ready i18n only; default locale remains `en`).
  - Replacing Firebase or changing deployment/build scripts.
  - Adding backend API implementation for settings/locale/gallery/banners (only swappable adapters already exist).

## Capabilities

- `settings-config`: expand typed settings for volunteer coordinator, gallery manifest, and schedules; consume settings in every shared/feature component.
- `common-styles`: add reusable semantic primitives for migrated headers/lists/forms/marquees and remove legacy utility bridges.
- `app-shell-navigation`: accessible shell, settings/locale-driven header/footer/social/contact/hero/loader, dynamic route titles, 404 fallback, reduced motion, cleanup.
- `announcements`: accessible, localized, type-styled banners docked below the header, reactive/lazy banner loading, cleanup.
- `donations`: accessible/localized donation rendering with shared button/link primitives and no dead code.
- `about`: localized/settings-driven About page with semantic markup and shared card/list primitives.
- `home`: settings-driven, localized landing page; shared primitives; correct upcoming event classification/title/labels; loading/error states; accessible marquee pause control and new-tab notices.
- `events`: localized/settings-driven events page; accessible calendar menu and live regions; cross-year grouping, async race fix, all-day ICS/escaping/filename fixes, data corrections.
- `contact`: localized/settings-driven contact page, management roster from settings, corrected link icons/tel hrefs, single support block, inquiry form with labels/validation/live status.
- `image-gallery`: settings/manifest-driven gallery, localized strings, accessible doorbell-free backdrop, focus reservation/restoration, touch captions, loading/error/empty states.
- `weekly-programs`: settings-driven schedules/volunteer contact, localized copy, accessible icons/headings, fixed email typo and schedule consistency, shared primitives.
- `religious-services`: localized/settings-driven overview + detail pages, accessible headings/repeated links/focus transfer on fragment navigation, cleaned subscriptions, shared reusable detail layout.

## Impact

- **Common Styles**: migrate templates off unmapped Tailwind color utilities; add `.page-card`, `.card-gradient-header`, `.feature-list`, `.feature-item`, `.info-banner`, `.icon-badge`, `.form-field`, `.form-error`, `.marquee-controls`, and footer/social semantic tokens; remove transitional utility bridge after consumers migrate.
- **Settings Schema**: add `volunteer` (`name`, `email`), `gallery` (`dataUrl`), `schedules.gurmatMusic`, and update schedules/volunteer/gallery defaults and `public/assets/config/app-settings.json`; add `public/assets/data/gallery.json`; refresh `public/assets/data/banners.json` and fix mismatched event descriptions in `public/assets/data/events.json`.
- **i18n Locale Keys**: expand `public/assets/i18n/en.json` namespaces `common`, `notFound`, `about`, `home`, `events`, `contact`, `gallery`, `programs`, `services`, `ceremony`, `forms`, `seo` and use `TranslatePipe`/`LocaleService` everywhere.
- **ADA / WCAG 2.1 AA**: all decorative icons `aria-hidden="true"`, complete accessible names, new-tab notices, live regions, focus traps including close buttons, focus restoration, reduced-motion guards, 44×44px targets, semantic headings/landmarks, labeled forms and errors, settings/i18n readiness.
