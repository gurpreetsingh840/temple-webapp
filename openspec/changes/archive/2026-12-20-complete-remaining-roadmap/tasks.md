# Tasks

## 1. Settings, Data, and Locale Assets

- [x] 1.1 Extend `AppSettings` model/defaults and `public/assets/config/app-settings.json` with `volunteer`, `gallery.dataUrl`, `schedules.gurmatMusic`, and consistent schedule entries.
- [x] 1.2 Add `public/assets/data/gallery.json` manifest with 24 curated images and locale title keys; refresh `public/assets/data/banners.json` with active localized entry; fix mismatched `public/assets/data/events.json` descriptions.
- [x] 1.3 Expand `public/assets/i18n/en.json` with all shared shell and feature keys, interpolation params, ARIA/new-tab/error/loading/empty strings, provider names, and form copy.

## 2. Common Styles and Shared Shell

- [x] 2.1 Add semantic tokens/primitives in `src/styles/themes.css` and `components.css` for migrated cards, gradient headers, feature lists, info banners, icon badges, forms, marquee controls, and banner types; remove legacy utility bridge.
- [x] 2.2 Migrate `AppComponent`, routes, and add localized `NotFoundComponent` + wildcard route; dynamic localized/settings titles; accessible skip/scroll controls; reduced motion; subscription cleanup.
- [x] 2.3 Migrate `HeaderComponent` (settings/locale labels/brand, desktop dropdown toggle/Escape/arrows, mobile trap internal close/focus restoration, accessible theme toggle, cleanup).
- [x] 2.4 Migrate `FooterComponent`, `SocialLinksComponent`, `ContactInfoComponent`, `PageHeroComponent`, `PageLoaderComponent` to settings/locale/shared primitives/ARIA; remove dead code and duplicate styles.
- [x] 2.5 Fix `AnalyticsService` filename/imports, harden analytics logging, remove `GlobalErrorHandler` console monkey-patch recursion risk.
- [x] 2.6 Migrate `BannerService` lazy loading/cleanup and `BannerComponent` accessible/localized/type-styled banner; remove unused header banner subscription.
- [x] 2.7 Migrate `DonationButtonComponent` accessibility/i18n/shared styles and remove dead method.

## 3. Feature Pages

- [x] 3.1 Migrate `AboutComponent` to localized/settings content, semantic headings/lists, `aria-hidden` icons, shared primitives.
- [x] 3.2 Migrate `HomeComponent` to settings/locale; shared primitives; accessible marquee pause/play and localized alt; upcoming events shared classification/title/loading/error; new-tab notices.
- [x] 3.3 Migrate `EventsService`/`EventsComponent`: settings defaults, locale formatting, cross-year window, race fix, accessible calendar menu/live regions, all-day ICS/escaping/filename fixes, shared category helper.
- [x] 3.4 Migrate `ContactComponent`/`ContactInfoComponent`: settings management roster, correct link icons/hrefs, single support block, localized copy, inquiry form with validation/status, `aria-hidden` icons.
- [x] 3.5 Migrate `ImageGalleryComponent`: settings-driven manifest fetch with loading/error/empty states, localized strings, focus restoration, accessible backdrop/dialog, touch captions, shared tokens.
- [x] 3.6 Migrate `WeeklyProgramsComponent`: settings schedules/volunteer/contact, localized copy, `aria-hidden` icons, fixed email typo/schedule consistency, shared primitives, cleanup.
- [x] 3.7 Migrate `ReligiousServicesComponent` and five ceremony detail pages: settings/locale, heading semantics, repeated-link context, fragment focus transfer + cleanup, `aria-hidden` icons, shared reusable detail layout component, shared styles.

## 4. Tests and Verification

- [x] 4.1 Add/update unit tests for settings expansion, events cross-year/ICS, gallery states, contact inquiry form validation, banner types/dismissal, and shell accessible behavior.
- [x] 4.2 Run `npx tsc --noEmit`, Karma unit tests, development and production builds, and `openspec validate complete-remaining-roadmap --strict`.
- [x] 4.3 Audit migrated templates/styles for hardcoded strings, hardcoded temple details, raw colors, missing `aria-hidden`, and subscription leaks.
