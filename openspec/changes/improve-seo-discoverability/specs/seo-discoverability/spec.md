## ADDED Requirements

### Requirement: Canonical Domain Consistency Across Crawl Assets

The system SHALL standardize the production canonical origin to `https://ricgurudwara.org` across `src/robots.txt`, `src/sitemap.xml`, `src/index.html`, and default `AppSettings.seo.siteUrl`, with zero references to `richmondsikhs.org` or duplicate `<link rel="canonical">` elements.

#### Scenario: Robots and sitemap reference canonical domain
- **WHEN** `src/robots.txt` and `src/sitemap.xml` are served from the built site
- **THEN** `robots.txt` references `https://ricgurudwara.org/sitemap.xml` and every `<loc>` entry in `sitemap.xml` uses the `https://ricgurudwara.org` origin with a current `<lastmod>` date

#### Scenario: Index HTML contains valid canonical and social metadata
- **WHEN** `src/index.html` is inspected before JavaScript execution
- **THEN** it contains exactly one `<link rel="canonical" href="https://ricgurudwara.org/">`, no `hreflang` link pointing to an external social URL, absolute HTTPS `og:image` and `twitter:image` URLs with matching dimensions, and descriptive copy covering both `Gurudwara` and `Gurdwara` spellings

### Requirement: Baseline and Runtime Structured Data

The system SHALL provide a single JSON-LD script element (`#temple-structured-data`) in `src/index.html` and dynamically refresh it from `AppSettingsService` and `LocaleService` via `SeoService` during route navigation, including `WebSite`, `PlaceOfWorship`, and (for non-home indexable routes) `BreadcrumbList`.

#### Scenario: Baseline JSON-LD exists before JavaScript loads
- **WHEN** a crawler reads the initial `index.html` without executing JavaScript
- **THEN** `#temple-structured-data` contains valid JSON-LD with `WebSite` (`name`, `alternateName`, `url`) and `PlaceOfWorship` (`name`, `alternateName`, `address`, `telephone`, `email`, `sameAs`)

#### Scenario: Runtime navigation refreshes JSON-LD without duplicating scripts
- **WHEN** Angular Router navigates between `/` and `/about`
- **THEN** `SeoService` updates the existing `#temple-structured-data` script in place with settings-driven `PlaceOfWorship` fields (omitting `telephone` if empty) and includes a `BreadcrumbList` on `/about` while omitting it on `/`

### Requirement: Dynamic Per-Route SEO Metadata and Not-Found Noindex

The system SHALL update `<title>`, `<meta name="description">`, `<meta name="robots">`, `<link rel="canonical">`, Open Graph tags, and Twitter Card tags via `SeoService` on every route navigation using localized keys and `AppSettingsService.seo`.

#### Scenario: Inner route updates canonical and description
- **WHEN** the user or crawler navigates to `/services/weekly-programs?tab=all#sunday`
- **THEN** `<link rel="canonical">` resolves to `https://ricgurudwara.org/services/weekly-programs`, `<meta name="description">` and `og:description` resolve from `meta.weeklyPrograms.description`, and `<meta name="robots">` is `index, follow`

#### Scenario: Unknown route sets noindex
- **WHEN** the user or crawler navigates to an unmatched route rendering the wildcard 404 component
- **THEN** `<meta name="robots">` is set to `noindex, nofollow` and `<title>` uses the localized `meta.notFound.title` key

### Requirement: Build-Time Static Route HTML Metadata

The production postbuild pipeline SHALL generate route-specific static `docs/<route>/index.html` files for all sitemap routes using `public/assets/config/app-settings.json` and `public/assets/i18n/en.json` so crawlers inspecting raw HTTP responses receive accurate per-route `<title>`, `<meta name="description">`, `<link rel="canonical">`, and Open Graph/Twitter tags.

#### Scenario: Postbuild generates route HTML files
- **WHEN** `npm run build:prod` runs `scripts/postbuild.js`
- **THEN** each non-home sitemap route has a corresponding `docs/<route>/index.html` containing its route-specific canonical URL, title, and description
