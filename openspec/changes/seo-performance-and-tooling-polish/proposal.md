# Proposal: SEO, Performance, Local Discovery, and Tooling Polish

## Why

Following the canonical domain and structured-data fixes in `improve-seo-discoverability`, several verified repository gaps still affect Core Web Vitals, social link previews, search result favicon display, local SEO signals, hosting headers, and developer verification:

- `src/index.html` loads an unused Google `Material Icons` stylesheet and lacks a `manifest.webmanifest`, `apple-touch-icon`, and real `src/favicon.ico` (referenced by `angular.json`).
- `public/assets/golden-temple-dawn.jpg` is 1.7 MB (`2880x1920`), slowing social share previews; `public/assets/home_back_ground.jpeg` (773 KB) is unused.
- `HomeComponent`, `AboutComponent`, `ImageGalleryComponent`, and `EventsComponent` are eagerly imported in `src/app/app.routes.ts`, pushing the initial bundle to 564.11 kB (above the 550 kB warning budget).
- `firebase.json` has no caching or security headers.
- `src/404.html` still contains a legacy redirect to `/temple-webapp/`.
- `PlaceOfWorship` JSON-LD lacks `geo` coordinates and Sunday `openingHoursSpecification`, and `/contact` lacks a dedicated Gurdwara Hours summary, visitor FAQ, and lazy-loaded Google Map embed.
- `scripts/generate-seo-pages.js` does not auto-refresh `<lastmod>` dates in `docs/sitemap.xml`.
- `npm run lint` fails because ESLint v10 requires flat config (`eslint.config.*`) instead of `.eslintrc.json`.

## Scope

### In Scope
- Remove the unused `Material Icons` `<link>` from `src/index.html`.
- Remove unused `public/assets/home_back_ground.jpeg`.
- Optimize `public/assets/golden-temple-dawn.jpg` to `1200x630` compressed JPEG and update `og:image:width`/`height` and `AppSettings.seo` defaults to match.
- Generate crisp square icon assets (`src/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-48.png`, `public/icon-192.png`, `public/icon-512.png`) and `src/manifest.webmanifest`; wire them into `angular.json` and `src/index.html`.
- Lazy-load `HomeComponent`, `AboutComponent`, `ImageGalleryComponent`, and `EventsComponent` in `src/app/app.routes.ts` to reduce initial JS bundle size below budget.
- Add caching and security headers in `firebase.json`.
- Replace the legacy `/temple-webapp/` redirect in `src/404.html` with a clean semantic fallback page.
- Extend `AppSettings.seo` with `geo` (`latitude`, `longitude`) and `openingHours` (Sunday hours only, derived from existing Sunday schedules) and emit them in `SeoService` and baseline `index.html` JSON-LD.
- Add a semantic, localized **Hours & Visitor FAQ** card and a **lazy-loaded Google Maps embed** card on `/contact` (layout-only CSS using theme variables, accessible `<details>`/`<summary>`, iframe `title`, `>= 44x44px` targets, no hardcoded copy/colors).
- Update `scripts/generate-seo-pages.js` to auto-refresh `<lastmod>` dates in `docs/sitemap.xml` during `postbuild`.
- Migrate `.eslintrc.json` to ESLint v10 flat config (`eslint.config.mjs`) so `npm run lint` runs cleanly.
- Do **not** silently alter the temple's configured street spelling or ZIP code (`6611 Elkhart Road, N. Chesterfield, VA 23235`); flag the public-record discrepancy (`Elkhardt Rd, 23225`) for owner confirmation.

### Out of Scope
- Replacing the temporary Facebook share link (requires the owner's permanent Facebook page slug URL).
- Full `@angular/ssr` migration (adds new packages and server-side hosting architecture).
- Installing Chrome or changing the external CI browser environment for Karma.
- Changing Monday-Saturday hours (unconfirmed; only documented Sunday schedule hours are encoded).

## Impacted Capabilities & Alignment

- `openspec/specs/app-shell-navigation`: lazy route boundaries, cleaned `src/index.html` (no unused Material Icons, added favicon/manifest), and clean `src/404.html`.
- `openspec/specs/settings-config`: adds optional/typed `geo` and `openingHours` fields under `AppSettings.seo`, plus updated default image dimensions (`1200x630`).
- `openspec/specs/contact`: adds localized Gurdwara Hours summary, accessible Visitor FAQ disclosure items, and a lazy-loaded Google Maps embed driven by `AppSettings`.
- `openspec/specs/seo-performance-and-tooling` (new delta capability): optimized assets/icons/manifest, Firebase caching/security headers, automatic sitemap `<lastmod>` refresh, and ESLint v10 flat config.

### Pillar Impacts (per `openspec/architecture.md`)
- **Common styles**: Reuse existing `.page-card`, `.card-gradient-header`, `.card-list-container`, `.heading-2`, `.text-body`, `.link-base`; component CSS in `contact.component.css` remains layout-only using semantic CSS variables.
- **Settings schema**: Extends `SeoSettings` with `geo` and `openingHours`.
- **i18n locale keys**: Adds `contact.hours*`, `contact.faq*`, and `contact.map*` keys in `public/assets/i18n/en.json`.
- **ADA / WCAG 2.1 AA**: Uses native `<details>`/`<summary>` for FAQ accordions (built-in keyboard `Enter`/`Space` support), descriptive iframe `title` for the embedded map, `aria-hidden="true"` on decorative icons, `>= 44x44px` interactive targets, and light/dark semantic contrast.
- **Punctuation**: Standard hyphen dashes (`-`) only.
