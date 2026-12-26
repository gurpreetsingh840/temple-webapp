# Design: Complete Remaining Roadmap Migrations

## Context

`openspec/architecture.md` defines canonical boundaries, semantic tokens, settings ownership, async i18n, and WCAG 2.1 AA requirements. Foundation changes established `core/config`, `core/i18n`, shared styles, and reactive `AppSettingsService`/`LocaleService`. This change migrates all remaining consumers and fixes known defects without changing the public route paths or visual layout language.

## Goals / Non-Goals

**Goals:**
- Make every shared component and feature page settings-driven and 100% locale-keyed.
- Satisfy WCAG 2.1 AA keyboard, focus, live-region, contrast, target-size, icon, and motion requirements.
- Replace unmapped Tailwind color utilities and duplicated component primitives with semantic classes/tokens in `src/styles/`.
- Correct documented event, calendar, marquee, form, and banner data/behavior bugs.

**Non-Goals:**
- Backend implementation of settings/locale/gallery feeds.
- A language switcher UI.
- Visual redesign beyond accessibility/contrast/token alignment.

## Decisions

1. **Settings expansion**
   - Add `volunteer: { name, email }`, `gallery: { dataUrl }`, and `schedules.gurmatMusic: ScheduleEntry[]` to `AppSettings` with typed defaults and matching JSON entries.
   - Components read `AppSettingsService` signals (`temple`, `contact`, `management`, `schedules`, `socialLinks`, `features`) or `ContactInfoService`; no component constructor reads settings synchronously.
   - `EventsService` injects settings/locale to default venue location and localize dates; `GalleryComponent` loads its manifest URL from settings after settings load.
   - `BannerService` lazily ensures settings + fetch completion once, exposing cached active banners with reactive dismiss state; no duplicate constructor subscriptions.

2. **i18n usage**
   - Templates use standalone `TranslatePipe` for all visible strings, ARIA labels, titles, loading/empty/error messages, and accessible new-tab notices.
   - TypeScript logic (relative days, categories, calendar labels, times, dates, inquiry errors) reads keys via `LocaleService.instant()` with active locale formatting.
   - `en.json` contains nested namespaces with `{{param}}` interpolation (e.g. `{{temple}}`, `{{year}}`, `{{days}}`, `{{count}}`).
   - Route `data.titleKey` values are resolved by `AppComponent` using `LocaleService` + temple settings, falling back to settings temple name.

3. **Shared visual primitives (`src/styles/`)**
   - `components.css` gains `.page-card`, `.card-gradient-header`, `.feature-list`, `.feature-item`, `.info-banner`, `.icon-badge`, `.form-field`, `.form-error`, `.marquee-controls`, `.photo-marquee`, `.service-card-grid` using existing semantic tokens.
   - `themes.css` adds semantic tokens for icon badges, gradient header text/icon, form backgrounds/errors, marquee controls, and banner type surfaces in both themes.
   - Component styles retain layout/grid/spacing/responsive rules only; colors, shadows, typography primitives come from shared tokens/classes. Remove transitional Tailwind color utility bridge after migration.

4. **Accessibility implementation**
   - Mobile drawer: add internal close button inside `#mobile-navigation` trap, label dialog, focus first/close control on open, restore focus to `.mobile-menu-toggle` on close, close on `Escape` and route navigation.
   - Desktop Services dropdown: click toggles, `aria-expanded`/`aria-controls`, `Escape` closes and restores focus, arrow keys move through menu items, focusout/pointerleave closes.
   - Events calendar menu: trigger toggles, options use `role="menu"`/`role="menuitem"`, arrow/Home/End/Escape handling, non-tab-stop backdrop, outside click/Escape closes and restores trigger focus.
   - Gallery lightbox: backdrop is a native button with `tabindex="-1"` (no tab stop) or dialog container click; opening records trigger, closing restores focus; dialog uses `<div role="dialog">`; arrow keys cycle; touch captions always visible under `(hover: none)`/small screens.
   - Inquiry form: Angular template-driven/Reactive form with labels, `aria-required`, `aria-invalid`, `aria-describedby`, inline error messages, status live region; submission produces local status (no backend dependency).
   - Reduced motion: guards in component styles for dropdown/route/hero/marquee/scroll behavior; marquee has accessible pause/play button.

5. **Bugs**
   - Events window compares `(year, month)` keys across year boundary; event loading initializes observers after both data load and view readiness; all-day events use ICS `VALUE=DATE` with exclusive next-day end, timed events UTC; escape ICS text and omit blank location lines; download filename includes event id/slug.
   - Home uses shared events category helper, clean title strips only trailing Nanakshahi parentheticals, passes localized `alt` to moments images.
   - Weekly programs reads schedule/contact settings; displays contact email via settings (fixes `sssricva` typo); consistent Khalsa times.
   - Banner uses configured type class and localized message keys; cached data refreshed when active window expired.

## CSS / Settings / i18n Impact

- **Common Styles**: `src/styles/tokens.css`, `themes.css`, `base.css`, `layout.css`, `components.css`, `motion.css` updated; no raw hex/rgb in migrated component CSS except token definitions.
- **AppSettings Schema**: `volunteer`, `gallery`, `schedules.gurmatMusic`; `public/assets/config/app-settings.json`, `public/assets/data/gallery.json`, `public/assets/data/banners.json`, `public/assets/data/events.json` updated.
- **Locale Namespaces**: `a11y`, `nav`, `footer`, `banner`, `contactInfo`, `social`, `meta`, `notFound`, plus new `common`, `about`, `home`, `events`, `contact`, `gallery`, `programs`, `services`, `ceremony`, `forms`.
- **ADA Verification Checklist**:
  - [ ] All decorative icons/SVGs have `aria-hidden="true"`; informative images have localized `alt`.
  - [ ] Every interactive control has an accessible name in both themes and `>= 44×44px` target.
  - [ ] Dialogs/menus trap/include close controls, close on `Escape`, and restore trigger focus.
  - [ ] External links announce `(opens in new tab)`; repeated links include item context.
  - [ ] Loading/error/empty states use `role="status"`/`role="alert"`/`aria-live`.
  - [ ] Forms have labels, required/invalid semantics, described-by errors, and live status.
  - [ ] Reduced-motion media query disables non-essential animation/marquee/smooth scrolling.
  - [ ] Light/dark contrast tokens pass for text, icons, banners, alerts, badges, footer/social links.
