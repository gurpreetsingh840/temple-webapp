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
- **THEN** `AppComponent` resolves route `data.titleKey`, `data.descriptionKey`, and `data.noIndex` through `LocaleService` and `AppSettingsService`, updates `<title>`, `<meta name="description">`, `<meta name="robots">`, `<link rel="canonical">`, Open Graph/Twitter tags, and `#temple-structured-data` JSON-LD via `SeoService`, emits `AnalyticsEvent.PAGE_VIEW`, replays `.route-enter` for 520ms, and `HeaderComponent` scrolls to `(0, 0)` and closes open menus

#### Scenario: Scroll progress and scroll-to-top visibility
- **WHEN** the user scrolls past 240px while `.site-footer` is not intersecting the viewport
- **THEN** `AppComponent` displays `.scroll-top` with `--progress` proportional to scroll depth, and clicking it scrolls smoothly to the top (or instantly under reduced motion)
