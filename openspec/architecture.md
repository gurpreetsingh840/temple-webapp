# Temple Webapp Architecture

This document defines the target architecture, styling rules, configuration boundaries, internationalization (i18n) strategy, and accessibility baseline for `temple-webapp` (Angular 21 standalone components). All new changes and migrations MUST align with these standards.

---

## 1. Target Angular Architecture & Folder Boundaries

Current code lives primarily under `src/app/pages/`, `src/app/services/`, and `src/app/shared/`. As capabilities are migrated, code MUST follow strict unidirectional boundaries under `src/app/`:

```text
src/app/
├── core/
│   ├── config/          # AppSettingsService, SettingsDataSource token/adapters, feature flags
│   ├── i18n/            # LocaleService, LocaleLoader token/adapters, translate pipe & date helpers
│   ├── models/          # Typed domain interfaces (AppSettings, EventData, Banner, ContactInfo, etc.)
│   └── services/        # App-wide singletons (ThemeService, AnalyticsService, BannerService,
│                        #   EventsService, VersionService, GlobalErrorHandler)
├── shared/
│   ├── ui/              # Pure/reusable UI components (Header, Footer, Banner, PageHero, PageLoader,
│   │                    #   DonationButton, ContactInfo, SocialLinks, ServiceCard, Lightbox, etc.)
│   ├── directives/      # Shared attribute directives (RevealDirective)
│   └── pipes/           # Shared presentation pipes (TranslatePipe, etc.)
└── features/            # Lazy-loaded routed feature domains (replacing src/app/pages/*)
    ├── home/
    ├── about/
    ├── events/
    ├── gallery/
    ├── contact/
    ├── programs/        # Weekly programs
    └── services/        # Religious services overview + individual ceremony pages
```

### Dependency Rules
- **`core/`** may only depend on Angular core/common/http, `rxjs`, and third-party SDKs (e.g., Firebase). `core/` MUST NOT import from `shared/` or `features/`.
- **`shared/`** may depend on `core/` (for config, i18n, theme, and analytics abstractions) and other `shared/` primitives. `shared/` MUST NOT import from `features/`.
- **`features/`** may depend on `core/` and `shared/`. A feature MUST NOT import directly from another feature's internal components or services; cross-feature state or models belong in `core/`.
- **Routing (`app.routes.ts`)**: All feature pages (including Home, About, Events, Gallery, Contact, Programs, and Services) SHOULD use `loadComponent` / `loadChildren` lazy boundaries and resolve document titles dynamically via locale keys and temple settings.

---

## 2. Styling Architecture

### Shared Styles Folder (`src/styles/`)
`src/styles.css` MUST act as the composition entrypoint importing focused partial stylesheets from `src/styles/`:

- `src/styles/tokens.css` - Design tokens: font stacks, fluid spacing/type scales, border radii, shadows, z-index layers, and easing curves.
- `src/styles/themes.css` - Semantic color tokens for `[data-theme='light']` and `[data-theme='dark']` (`--bg-primary`, `--bg-surface`, `--bg-subtle`, `--text-primary`, `--text-secondary`, `--heading-color`, `--accent-saffron*`, `--border-color`, `--footer-*`, `--banner-*`, etc.).
- `src/styles/base.css` - Base resets, typography (`h1`–`h6`, `p`, `a`), `:focus-visible` ring, `44×44px` minimum interactive target sizing, and `.skip-link`.
- `src/styles/layout.css` - Page/section containers (`.page-container`, `.content-container`, `.section-container`, `.grid-2-cols`, `.grid-3-cols`, `.service-detail-layout`).
- `src/styles/components.css` - Shared UI primitives (`.card`, `.card-gradient`, `.card-list-container`, `.btn-primary`, `.btn-outline`, `.link-arrow`, `.link-base`, `.icon-circle`, `.pill`, `.section-eyebrow`, `.gregorian-date`, `.callout-quote`).
- `src/styles/motion.css` - Scroll reveal (`.reveal`), route transitions, and `@media (prefers-reduced-motion: reduce)` overrides.

### Component Styling Rules
- **Layout Only**: Component stylesheets (`*.component.css`) MUST contain only component-local layout, grid/flex positioning, sticky offsets, and responsive breakpoints.
- **No Hardcoded Colors**: Raw hex (`#fff`, `#0f141e`), `rgb(...)`, or hardcoded gradients MUST NOT appear in component CSS or templates. Always reference semantic CSS variables from `src/styles/themes.css`.
- **No Duplicated Primitives**: Do not re-declare `.heading-*`, `.card`, `.btn-*`, `.icon-circle`, `.link-arrow`, `.gregorian-date`, or `.footer-*` styles in component stylesheets.
- **Tailwind Discipline**: Do not mix unmapped Tailwind color utilities (`text-orange-600`, `dark:text-gray-300`, `bg-gray-100/10`, `dark:bg-orange-900/50`) with theme CSS variables. Use semantic CSS classes from `src/styles/` for colors and surfaces, and reserve Tailwind utilities strictly for structural spacing/flex/grid if used at all.

---

## 3. Settings-Driven Content

All dynamic temple metadata, operational details, and feature toggles MUST be centralized in a unified `AppSettings` model and served through `AppSettingsService` (`core/config/app-settings.service.ts`) so they can be updated without code deployments.

### What Must Live in Settings (Never Hardcoded in Components or Routes)
1. **Temple Identity & Branding**: `templeName`, `shortName`, `locationSubtitle`, `logoPath`, default SEO/OG metadata.
2. **Contact & Directory**: Street address, city, state, zip, primary phone, primary email, Google Maps URL template, and the `management` / `sevadars` roster (role, name, phone).
3. **Schedules & Timings**: Weekly rhythm summary (Sunday Deewan, Guru ka Langar, Khalsa School, Gurmat Music Classes) and program time slots.
4. **External & Social Links**: Social platforms (`facebook`, `github`, etc.), PayPal/donation links, and calendar/map integrations.
5. **Announcements & Feature Flags**: `donation.enabled`, `banners` config (`dataUrl`, `cacheTimeoutSeconds`, `dismissTimeoutSeconds`), and future feature toggles.
6. **Platform Config**: Firebase/analytics options.

### Backend-Swappable Adapter Pattern
- `AppSettingsService` MUST depend on an abstract `SettingsDataSource` injection token (`load(): Observable<AppSettings>` / `Promise<AppSettings>`), initialized during `provideAppInitializer`.
- The initial adapter reads static JSON (`/assets/config/app-settings.json`); a future backend API adapter can be swapped in `app.config.ts` with zero changes to feature or UI components.
- `AppSettingsService` MUST expose reactive Angular `signal`s (never requiring synchronous constructor reads before initialization completes) and a single canonical `AppSettings` interface in `core/models/app-settings.model.ts`.

---

## 4. Server-Ready Internationalization (i18n)

All user-facing text MUST be externalized to locale keys so the application can support multiple languages (e.g., English `en` and Punjabi `pa`) and load translations from a backend API in the future without modifying components.

### Rules
- **100% Keyed Strings**: No hardcoded visible prose, headings, nav labels, button labels, `aria-label`s, `alt` templates, route page `<title>` strings, error/loading/empty states, or relative date labels (`Today`, `Tomorrow`, `In N days`) in HTML templates or TypeScript files.
- **Async Locale Loader**: `LocaleService` (`core/i18n/locale.service.ts`) loads locale bundles asynchronously through an abstract `LocaleLoader` injection token (defaulting to `/assets/i18n/{locale}.json`, swappable to a REST API endpoint).
- **Reactive Consumption**: Templates bind keys via `TranslatePipe` (`{{ 'home.hero.title' | translate }}` or with interpolation params) and TypeScript consumers read `LocaleService.instant(...)` / reactive signals.
- **Locale-Aware Formatting**: All `Intl.DateTimeFormat` / `toLocaleString` / `toLocaleDateString` calls MUST pass the active locale from `LocaleService` (never hardcoded `'en-US'` or `'default'`).
- **Dynamic Data Localization**: JSON feeds (`events.json`, `banners.json`, `gallery.json`) MUST support localized fields or locale-keyed bundles when served from static assets or a backend API.
- **No Em Dashes**: User-facing copy, templates, locale files, data, and documentation MUST NOT use em dash characters (Unicode U+2014). Always use a standard hyphen dash (`-`) instead.

---

## 5. ADA / WCAG 2.1 AA Baseline

Every feature, shared component, and style change MUST satisfy WCAG 2.1 Level AA:

1. **Semantic HTML & Landmarks**:
   - Single `<main id="main-content" tabindex="-1">`, `<header>`, `<footer>`, and labeled `<nav aria-label="...">` landmarks.
   - Exactly one `<h1>` per page; monotonic heading levels (`h1` -> `h2` -> `h3`) with no skipped levels.
   - Never attach click handlers to non-interactive elements (`<div>`, `<span>`); use native `<button type="button">` or `<a href/routerLink>`.
2. **Keyboard Navigation**:
   - All dropdowns, mobile drawers, calendar menus, and modal lightboxes MUST support `Tab`/`Shift+Tab`, `Enter`/`Space` toggles, and `Escape` dismissal.
   - Menus/dropdowns MUST use proper disclosure (`aria-expanded`, `aria-controls`) or `role="menu"` / `role="menuitem"` + arrow-key navigation without stray hidden backdrop tab stops.
3. **Focus Management**:
   - High-visibility `:focus-visible` indicator on all interactive controls.
   - Modal dialogs (`role="dialog" aria-modal="true"`) MUST trap focus *including* their close button inside the trapped container and **restore focus** to the triggering element when closed.
   - Skip links and route fragment scrolls MUST move focus to the target landmark/section (`tabindex="-1"` + `.focus()`).
4. **Contrast, Targets & Text Scaling**:
   - Maintain `>= 4.5:1` contrast for normal text and `>= 3:1` for large text, icons, and interactive borders in **both** `[data-theme='light']` and `[data-theme='dark']` (including text over hero scrims and social icons).
   - All interactive controls MUST meet `>= 44×44px` hit target size (`display: inline-flex` on inline links where needed so the bounding box honors `min-height`).
   - Layouts MUST remain intact when user text-size preferences (`small`, `normal`, `large`) or 200% browser zoom are active.
5. **Forms, Labels & Live Regions**:
   - All form controls MUST have programmatic `<label for="...">`, `aria-required`, `aria-invalid`, and `aria-describedby` pointing to error/help text.
   - Loading spinners, error alerts, empty states, dismissible announcements, and lightbox counters MUST use `role="status"` / `role="alert"` and `aria-live="polite"` appropriately.
6. **Icons, Links, Media & Motion**:
   - All decorative `<i class="fa-...">` and `<svg>` icons MUST carry `aria-hidden="true"`.
   - Informative images require descriptive `alt` text; purely decorative images require `alt=""`.
   - Repeated links ("Read more", "Add to calendar") MUST include item context via `aria-label` or `.sr-only` text; links opening in a new tab (`target="_blank"`) MUST announce `(opens in new tab)` to assistive technology.
   - Continuous animations, transitions, and marquees MUST include `@media (prefers-reduced-motion: reduce)` fallbacks (and pause/reduce motion cleanly).
