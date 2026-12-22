# app-shell-navigation Specification

## Purpose

Provides application initialization, global routing shell, responsive header/footer navigation, light/dark theme and text-size preferences, scroll progress and scroll-to-top controls, version cache invalidation, and global error/analytics tracking.

## Requirements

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

### Requirement: Desktop and Mobile Site Navigation

The system SHALL render `HeaderComponent` (`src/app/shared/components/header/header.component.ts`) with primary links (`Home`, `Services` dropdown, `Programs`, `Events`, `Gallery`, `About`, `Contact`), desktop text-size/theme toggles, and a responsive mobile drawer below `1120px`, with the navigation container and mobile drawer content horizontally aligned to the shared page content gutter.

#### Scenario: Desktop Services dropdown interaction
- **WHEN** the user hovers, focuses into, or clicks `.nav-service-toggle`
- **THEN** `HeaderComponent` opens the 6-item Services submenu (`Services overview`, `Akhand Path`, `Sehaj Path`, `Sukhmani Sahib`, `Anand Karaj`, `Antim Ardas`) and closes it when pointer or focus leaves the wrapper or a link is clicked

#### Scenario: Mobile navigation drawer interaction
- **WHEN** the user activates `.mobile-menu-toggle` below `1120px`
- **THEN** `HeaderComponent` opens `#mobile-navigation` (`role="dialog" aria-modal="true"` with `cdkTrapFocus`), aligns its content to the shared left content gutter, allows toggling the Services accordion, switching text size (`small`, `normal`, `large`), toggling dark mode, or pressing `Escape` to close

#### Scenario: Header container aligns with page content
- **WHEN** the header renders on any primary route
- **THEN** `.site-nav` shares the `--content-max-width` width and responsive side gutters used by page containers so the brand/menu left edge lines up with the page content left edge

### Requirement: Theme and Text Size Preferences

The system SHALL manage light/dark mode (`data-theme` attribute, `.dark` class, `localStorage['darkMode']`, `prefers-color-scheme` fallback) and root font-size scaling (`small: 90%`, `normal: 100%`, `large: 112.5%` in `localStorage['textSize']`) via `ThemeService`.

#### Scenario: User toggles dark mode
- **WHEN** `AppComponent.toggleDarkMode()` runs from the header toggle
- **THEN** `ThemeService.toggleTheme()` persists the mode to `localStorage`, updates `document.documentElement`, and tracks `AnalyticsEvent.THEME_CHANGE`

### Requirement: Global Footer

The system SHALL render `FooterComponent` (`src/app/shared/components/footer/footer.component.ts`) with temple branding, `<app-contact-info>`, weekly hours summary, `Explore` and `Programs & services` navigation links, `<app-donation-button context="footer" [showTitle]="false">`, copyright year, and `<app-social-links location="footer" />`.

#### Scenario: Footer initializes settings for social links
- **WHEN** `FooterComponent.ngOnInit()` runs
- **THEN** it awaits `AppSettingsService.loadSettings()` and displays footer navigation, donation status, and social links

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

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/shared/components/header/header.component.html:114-116`: Mobile `.theme-toggle` button has no `aria-label` (renders only `☀`/`☾` inside `aria-hidden="true"`), whereas desktop `.theme-toggle` at line 50 has `[attr.aria-label]`.
- `src/app/shared/components/header/header.component.html:20`: Desktop `.nav-service-toggle` binds `(click)="openServicesMenu()"` instead of toggling, so keyboard/pointer users cannot close the dropdown by activating the button again; there is also no `Escape` or arrow-key dismissal/navigation for the desktop dropdown.
- `src/app/shared/components/header/header.component.html:70-120`: Mobile dialog uses `cdkTrapFocus` on `#mobile-navigation`, which excludes the external `.mobile-menu-toggle` close button (`line 57`), and lacks an internal close button despite `.mobile-menu-heading button` CSS rules (`header.component.css:361-373`); closing via `Escape` does not restore focus to `.mobile-menu-toggle`.
- `src/app/app.component.ts:37-49`: Decorative `<svg>` inside `.scroll-top` button lacks `aria-hidden="true"`.
- `src/app/shared/components/header/header.component.css:192` and `src/app/app.component.ts:54-67`: `@keyframes dropdown-in` and `.route-enter` lack `@media (prefers-reduced-motion: reduce)` guards.
- `src/app/shared/components/social-links/social-links.component.ts:36-45` & `.html:15`: Social link colors use Tailwind utilities (`text-gray-600`, `text-blue-400`, `text-gray-400`) that fail WCAG AA contrast against light (`#f2ede4`) or dark (`#1a2b4c`) footer backgrounds.

### Hardcoded / Duplicated Styles
- `src/app/shared/components/header/header.component.css:53,19,183-191,242-285`: Hardcodes `#ffd99f`, shadow `rgb(var(--shadow-color) / 0.09)` / `0.16`, and local radii instead of design tokens (`var(--shadow-soft)`, `var(--radius-*)`).
- `src/app/shared/components/footer/footer.component.css:108-127,175`: Duplicates `.footer-directions`, `.footer-donate`, and footer link styles already defined in `src/styles.css:733-778`.
- `src/app/shared/components/social-links/social-links.component.ts:36-45` & `.html:6,14-15`: Hardcodes Tailwind color/hover utilities instead of theme CSS variables; `.social-links .fab` (`social-links.component.css:17-19`) overrides `text-5xl` in HTML.
- `src/app/shared/components/page-hero/page-hero.component.ts:37,80,90,93`: Duplicates `.heading-1` fluid typography rules from `src/styles.css:288-294`.

### Hardcoded Temple Details
- `src/app/app.routes.ts:8`: `TEMPLE_NAME = 'Gurudwara Singh Sabha Richmond VA'` hardcoded in routes.
- `src/app/shared/components/header/header.component.html:4-5`: Hardcodes `assets/khanda.svg`, `Gurudwara Singh Sabha`, and `Richmond, VA`.
- `src/app/shared/components/footer/footer.component.html:5-6,15-17,51`: Hardcodes `assets/khanda.svg`, `Gurudwara Singh Sabha`, `Richmond, Virginia`, weekly timings (`Sunday Deewan 10:30 AM`, `Guru ka Langar 1:15 PM`, `Khalsa School Sundays · 11 AM`), and copyright text.
- `src/app/shared/components/page-hero/page-hero.component.ts:17`: Hardcodes eyebrow `Gurudwara Singh Sabha Richmond VA`.
- `src/app/shared/components/social-links/social-links.component.html:11`: Hardcodes GitHub URL `https://github.com/gurpreetsingh840/temple-webapp` instead of reading from `AppSettingsService.settings.socialLinks`.
- `src/index.html:6,19-54,189`: Hardcodes temple name, SEO/OG URLs, Facebook link, and initial loader text.

### Hardcoded UI Strings & i18n
- `src/app/app.component.ts:20,35` & `src/app/app.routes.ts:14-83`: `"Skip to Main Content"`, `"Scroll to top"`, and all route `data.title` strings are hardcoded English.
- `src/app/shared/components/header/header.component.ts:37-59` & `.html:13-119`: All nav labels, text-size/theme ARIA labels, `"Explore"`, and `"Contact us"` are hardcoded English.
- `src/app/shared/components/footer/footer.component.html:8-53`: All section headings (`Visit our sangat`, `Explore`, `Programs & services`, `Support the community`), schedule labels, nav texts, and blessing (`Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh`) are hardcoded English.
- `src/app/shared/components/page-loader/page-loader.component.ts:7,12`: `"Loading content"` and `"Preparing the sangat"` are hardcoded English.
- `src/app/shared/components/social-links/social-links.component.html:4,12`: Screen-reader labels are hardcoded English.

### Loading / Empty / Error States & Bugs
- `src/app/shared/services/analytics.service .ts`: Filename contains a trailing space before `.ts`.
- `src/app/shared/services/global-error-handler.service.ts:10-14`: Monkey-patches `console.error` in constructor; recursive error risk if analytics logging fails and calls `console.error`.
- `src/app/shared/components/social-links/social-links.component.ts:23-26`: `await this.appSettingsService.loadSettings()` has no `try/catch` and no loading/empty handling.
- `src/app/shared/components/header/header.component.ts:88-98`: Subscribes to `router.events` and `bannerService.getBanners()` without `takeUntilDestroyed` / `ngOnDestroy` cleanup; unused `MenuItem.icon`, `banners` signal, and `navigateWithFragment()` dead code (`lines 12,63,145-166`).
- `src/app/shared/components/footer/footer.component.ts:34-38`: Unused `trackGitHubClick()` dead code.
- `src/app/shared/models/app-settings.model.ts:1-8` vs `src/app/shared/services/app-settings.service.ts:6-20`: Duplicate divergent `AppSettings` interface definitions.
- `src/app/app.routes.ts`: No wildcard `**` 404 fallback route defined in Angular Router.
