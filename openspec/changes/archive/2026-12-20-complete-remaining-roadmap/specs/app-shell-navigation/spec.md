# Spec Delta: app-shell-navigation

## MODIFIED Requirements

### Requirement: Application Initialization and Routing Shell

The system SHALL initialize `AppSettingsService`, `LocaleService` (default locale), Firebase Analytics (when `firebase.apiKey` is present), and `VersionService` via `provideAppInitializer` in `src/app/app.config.ts` without rejecting bootstrap when settings or locale fetches fail, render an initial loader (`#initial-loader` in `src/index.html`), and wrap routed views in `<main id="main-content" tabindex="-1">` with a skip link, `HeaderComponent`, `BannerComponent`, `FooterComponent`, and a floating scroll-to-top button in `src/app/app.component.ts`.

#### Scenario: App bootstrap loads settings and locale
- **WHEN** Angular initializes the application
- **THEN** `AppSettingsService.loadSettings()` and `LocaleService.loadLocale()` run concurrently before the initializer resolves, then Firebase and `VersionService` initialize

#### Scenario: Locale fetch fails during bootstrap
- **WHEN** the locale loader rejects
- **THEN** `LocaleService` records `loadError`, bootstrap still resolves, and translations fall back to keys/English defaults

#### Scenario: Route navigation updates title, analytics, and entrance animation
- **WHEN** Angular Router emits `NavigationEnd`
- **THEN** `AppComponent` resolves route `data.titleKey` through `LocaleService` with temple settings as interpolation/fallback, updates `Title`, emits `AnalyticsEvent.PAGE_VIEW`, replays `.route-enter` for 520ms, and `HeaderComponent` scrolls to `(0, 0)` and closes open menus

#### Scenario: Scroll progress and scroll-to-top visibility
- **WHEN** the user scrolls past 240px while `.site-footer` is not intersecting the viewport
- **THEN** `AppComponent` displays `.scroll-top` with `--progress` proportional to scroll depth, and clicking it scrolls smoothly to the top (or instantly under reduced motion)

## ADDED Requirements

### Requirement: Accessible Shell Navigation and Controls

The system SHALL provide an accessible desktop Services disclosure menu and mobile drawer in `HeaderComponent`, localized shell content and accessible scroll-to-top/skip controls in `AppComponent`, and localized settings-driven branding in header/footer/hero/loader.

#### Scenario: Desktop Services dropdown keyboard interaction
- **WHEN** focus is on `.nav-service-toggle` and the user presses `Enter`/`Space` or `Escape`, uses `ArrowDown`/`ArrowUp`, or clicks outside/focus leaves
- **THEN** the menu toggles open/closed with `aria-expanded`/`aria-controls`, arrow keys move between menu links, `Escape` closes and restores focus to the toggle, and route activation closes the menu

#### Scenario: Mobile drawer trap includes internal close and restores focus
- **WHEN** the user opens the mobile drawer below `1120px` and activates its internal close button, presses `Escape`, or clicks a navigation link
- **THEN** focus is trapped including the internal close button inside `#mobile-navigation`, the dialog is labelled, and closing via button/`Escape` restores focus to `.mobile-menu-toggle`

#### Scenario: Theme/text-size controls have accessible names
- **WHEN** desktop or mobile theme and text-size controls render
- **THEN** both theme toggles expose localized `aria-label` values, text-size buttons expose localized labels and `aria-pressed`, and decorative glyphs/SVGs are `aria-hidden="true"`

### Requirement: Localized Shell Fallbacks and Error Safety

The system SHALL define localized not-found routing at wildcard `**`, localized page titles/loading labels, settings-driven social links with AA-contrast tokens, and resilient analytics/error handling without console monkey-patching.

#### Scenario: Unknown route displays localized 404
- **WHEN** a user navigates to an unmatched route
- **THEN** the wildcard route renders a localized not-found page with home/contact links and sets the localized document title

#### Scenario: Analytics/error logging fails
- **WHEN** analytics tracking or global error handling throws
- **THEN** errors are caught without recursive console handling or breaking UI rendering

#### Scenario: Social links render from settings
- **WHEN** footer/about/contact social links render after settings load
- **THEN** links derive from `socialLinks` settings, include localized platform labels with new-tab indication, use semantic theme colors for AA contrast, and show no hardcoded GitHub URL fallback
