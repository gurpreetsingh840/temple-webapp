# Design: SEO Discoverability and Canonical Metadata

## Architecture & Module Boundaries

Changes align strictly with `openspec/architecture.md`:

- **`src/app/core/models/app-settings.model.ts`**
  - Add `SeoSettings` interface:
    - `siteUrl: string` (default `'https://ricgurudwara.org'`)
    - `alternateNames: string[]` (default `['Gurdwara Singh Sabha Richmond', 'Richmond Gurdwara', 'Sikh Temple Richmond VA']`)
    - `defaultImagePath: string` (default `'assets/golden-temple-dawn.jpg'`)
    - `defaultImageWidth: number` (default `2880`)
    - `defaultImageHeight: number` (default `1920`)
  - Add `seo: SeoSettings` to `AppSettings` and `DEFAULT_APP_SETTINGS`.
- **`src/app/core/config/app-settings.service.ts`**
  - Expose `readonly seo = computed<SeoSettings>(() => this.settingsSignal().seo)`.
- **`src/app/core/services/seo.service.ts`** (new singleton in `core/services/`)
  - Depends only on Angular `@angular/core`, `@angular/common` (`DOCUMENT`), `@angular/platform-browser` (`Meta`, `Title`), `AppSettingsService`, and `LocaleService`. Zero imports from `shared/` or `features/`.
  - Exposes `updateRouteSeo(input: RouteSeoInput): void`:
    - Normalizes `siteUrl` (strips trailing slash) and route path (strips query/hash, ensures leading `/`, maps root to `/`).
    - Resolves canonical URL (`https://ricgurudwara.org/` for home, `https://ricgurudwara.org/about` for `/about`, etc.).
    - Updates `<title>`, `<meta name="description">`, `<meta name="robots">` (`noindex, nofollow` when `noIndex` is true, else `index, follow`).
    - Updates/creates single `<link rel="canonical">` element (reusing any existing element and removing duplicates if present).
    - Updates Open Graph tags (`og:title`, `og:description`, `og:url`, `og:site_name`, `og:image`, `og:image:width`, `og:image:height`) and Twitter Card tags (`twitter:title`, `twitter:description`, `twitter:image`).
    - Builds and writes a JSON-LD `<script id="temple-structured-data" type="application/ld+json">` `@graph` containing:
      - `WebSite` (`@id`, `name`, `alternateName`, `url`)
      - `PlaceOfWorship` (`@id`, `name`, `alternateName`, `url`, `description`, `telephone` when non-empty, `email`, `logo`, `image`, `address` as `PostalAddress`, `sameAs` non-empty HTTP social URLs, `openingHoursSpecification` derived from Sunday schedules when present)
      - `BreadcrumbList` for non-home, indexable routes (Home -> current page).
  - Resolves all visible metadata strings through `LocaleService` and `AppSettingsService`; no hardcoded temple details inside the service.
- **`src/app/app.component.ts`**
  - Extends `RouteTitleInfo` to `RouteSeoInfo` (`titleKey?`, `descriptionKey?`, `homeTitle: boolean`, `noIndex: boolean`).
  - Delegates document title and meta/canonical/structured-data updates on `NavigationEnd` to `SeoService.updateRouteSeo(...)`.
- **`src/app/app.routes.ts`**
  - Adds `descriptionKey` to every named route (`meta.<page>.description`) and `noIndex: true` on wildcard `**`.
- **`src/index.html`**
  - Standardizes all URLs to `https://ricgurudwara.org/`.
  - Removes duplicate `<link rel="canonical">` and invalid Facebook `<link rel="alternate" hreflang="en">`.
  - Sets absolute `og:image` and `twitter:image` URLs with accurate dimensions (`2880` x `1920`).
  - Updates default `<meta name="description">` and `<meta name="keywords">` to include natural `Gurdwara` / `Richmond Gurdwara` coverage alongside official `Gurudwara Singh Sabha Richmond VA` identity.
  - Adds baseline static JSON-LD `<script id="temple-structured-data" type="application/ld+json">` so crawlers that do not execute JS still see `WebSite` and `PlaceOfWorship` identity data. `SeoService` overwrites this same element ID at runtime so there is never duplicate JSON-LD.
- **`src/robots.txt` & `src/sitemap.xml`**
  - Update domain from `https://richmondsikhs.org` to `https://ricgurudwara.org` and refresh `<lastmod>` to `2026-12-26`.
- **`scripts/generate-seo-pages.js` & `scripts/postbuild.js`**
  - Zero-dependency Node script run after `docs/index.html` is copied in `postbuild.js`.
  - Reads `public/assets/config/app-settings.json`, `public/assets/i18n/en.json`, and `docs/index.html`.
  - For each non-home route in the sitemap (`/about`, `/gallery`, `/events`, `/services/weekly-programs`, `/services/religious-services`, `/services/akhand-path`, `/services/sehaj-path`, `/services/sukhmani-sahib`, `/services/anand-karaj`, `/services/antim-ardas-ceremony`, `/contact`), replaces `<title>`, `<meta name="description">`, `<link rel="canonical">`, `og:title`, `og:description`, `og:url`, `twitter:title`, and `twitter:description` and writes `docs/<route>/index.html`.
  - Firebase Hosting serves static files matching the URL path before applying SPA rewrites, so crawlers receive route-specific HTML immediately.

## CSS Tokens & Styling

No CSS, token, theme, or component stylesheet changes are required.

## Settings Schema & Locale Keys

### `AppSettings.seo`
```json
"seo": {
  "siteUrl": "https://ricgurudwara.org",
  "alternateNames": [
    "Gurdwara Singh Sabha Richmond",
    "Richmond Gurdwara",
    "Sikh Temple Richmond VA"
  ],
  "defaultImagePath": "assets/golden-temple-dawn.jpg",
  "defaultImageWidth": 2880,
  "defaultImageHeight": 1920
}
```

### `public/assets/i18n/en.json` (`meta.*`)
Add `description` keys for:
- `meta.home.description`
- `meta.about.description`
- `meta.gallery.description`
- `meta.events.description`
- `meta.contact.description`
- `meta.weeklyPrograms.description`
- `meta.religiousServices.description`
- `meta.akhandPath.description`
- `meta.sehajPath.description`
- `meta.sukhmaniSahib.description`
- `meta.anandKaraj.description`
- `meta.antimArdas.description`
- `meta.notFound.description`

All strings support `{{temple}}` interpolation where needed and strictly avoid em dashes (U+2014).

## ADA Verification Checklist

- [x] No changes to semantic landmarks, heading hierarchy (`h1`-`h3`), or interactive controls.
- [x] No changes to keyboard navigation, focus traps, or focus restoration.
- [x] Invalid `hreflang` attribute pointing to an external social URL is removed.
- [x] Unique, descriptive, localized `<title>` and `<meta name="description">` improve screen reader page identification on route change.
- [x] No changes to light/dark color contrast, touch target sizing, or `prefers-reduced-motion` behavior.
