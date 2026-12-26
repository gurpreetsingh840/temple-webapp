# Proposal: Improve SEO Discoverability and Canonical Metadata

## Why

In Google search results for Richmond Gurdwara queries, `ricgurudwara.org` currently ranks behind another Gurdwara website and displays the raw domain name instead of a proper site name, with no sitelinks. Repository inspection revealed several technical SEO defects actively suppressing indexing and rankings:

- `src/robots.txt` and `src/sitemap.xml` still reference `https://richmondsikhs.org` instead of the canonical production domain `https://ricgurudwara.org`, and sitemap `<lastmod>` dates are stale (`2025-02-01`).
- `src/index.html` uses `https://www.ricgurudwara.org/` (inconsistent with `https://ricgurudwara.org/`), contains a duplicate `<link rel="canonical">`, misuses `<link rel="alternate" hreflang="en">` pointing at a Facebook share URL, uses relative `og:image`/`twitter:image` URLs with inaccurate dimensions, and lacks `WebSite` / `PlaceOfWorship` JSON-LD structured data.
- `AppComponent` updates only `<title>` on route navigation, leaving the homepage `<meta name="description">`, Open Graph tags, and `<link rel="canonical">` on every inner route.
- All routes are served from the same SPA `index.html` shell, so crawlers that inspect initial HTML see duplicate homepage metadata for `/about`, `/events`, `/contact`, and `/services/*`.

## Scope

### In Scope
- Standardize canonical origin across the repository on `https://ricgurudwara.org` (no `www`).
- Fix `src/robots.txt` and `src/sitemap.xml` to use `https://ricgurudwara.org` and up-to-date `<lastmod>` values.
- Clean up `src/index.html` metadata (remove duplicate canonical and invalid `hreflang`, use absolute HTTPS `og:image`/`twitter:image` with accurate dimensions, include natural `Gurdwara` spelling coverage, and add baseline `WebSite` and `PlaceOfWorship` JSON-LD).
- Add a typed `seo` configuration section to `AppSettings` (`core/models/app-settings.model.ts`, `core/config/app-settings.service.ts`, `public/assets/config/app-settings.json`, `public/assets/config/app-settings.local.json`).
- Add localized `meta.<route>.description` entries to `public/assets/i18n/en.json` and wire `descriptionKey` (and `noIndex` for wildcard 404) in `src/app/app.routes.ts`.
- Create `src/app/core/services/seo.service.ts` to update `<meta name="description">`, `<meta name="robots">`, `<link rel="canonical">`, Open Graph/Twitter tags, and JSON-LD structured data (`WebSite`, `PlaceOfWorship`, `BreadcrumbList`) on every route navigation from settings and locale keys.
- Add a zero-dependency postbuild script (`scripts/generate-seo-pages.js`) invoked from `scripts/postbuild.js` to emit route-specific static `docs/<route>/index.html` files with accurate `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph, and Twitter metadata for initial HTML crawlers (compatible with both Firebase Hosting and GitHub Pages).
- Update unit tests for `AppComponent`, `AppSettingsService`, and new `SeoService`.

### Out of Scope
- Full Angular SSR (`@angular/ssr`) migration or new runtime/build dependencies.
- Off-page and external actions (Google Search Console verification, Google Business Profile updates, DNS `www` to apex 301 redirect, replacing the Facebook share link with a permanent page slug).
- Schema.org `Event` rich-result markup for Nanakshahi calendar observances (excluded to avoid Search Console warnings where explicit start times and event metadata are not present).
- Visual layout, typography, or stylesheet changes.

## Impacted Capabilities & Alignment

- `openspec/specs/seo-discoverability` (new capability): canonical domain, `robots.txt`, `sitemap.xml`, baseline `index.html` metadata/JSON-LD, and build-time route HTML metadata.
- `openspec/specs/app-shell-navigation`: `AppComponent` updates full SEO metadata (description, canonical, Open Graph, Twitter, robots, structured data) alongside `<title>` on `NavigationEnd`.
- `openspec/specs/settings-config`: adds `seo` section (`siteUrl`, `alternateNames`, `defaultImagePath`, `defaultImageWidth`, `defaultImageHeight`) to `AppSettings` and `AppSettingsService`.
- `openspec/specs/i18n`: adds localized `meta.<route>.description` keys and keeps hyphen-dash punctuation rules (zero em dashes).

### Pillar Impacts (per `openspec/architecture.md`)
- **Common styles**: None (no CSS or design token changes).
- **Settings schema**: Adds `AppSettings.seo` with safe defaults in `DEFAULT_APP_SETTINGS`, served reactively via `AppSettingsService.seo`.
- **i18n locale keys**: Adds `meta.*.description` keys under existing `meta` namespace in `public/assets/i18n/en.json`.
- **ADA / WCAG 2.1 AA**: No negative impact to landmarks, keyboard nav, focus, contrast, or motion; improves document semantics via accurate unique route titles/descriptions and proper removal of invalid `hreflang` attribute.
- **Punctuation**: Standard hyphen dashes (`-`) only across all code, JSON, docs, and metadata.
