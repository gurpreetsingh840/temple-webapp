## ADDED Requirements

### Requirement: Optimized Assets, Favicons, Web Manifest, and Hosting Headers

The system SHALL ship an optimized `1200x630` `golden-temple-dawn.jpg` social preview image, remove unused `home_back_ground.jpeg`, include square favicon/touch/PWA icons with `src/manifest.webmanifest`, configure Firebase caching and security headers, and provide a clean `src/404.html` without legacy `/temple-webapp/` redirects.

#### Scenario: Production build includes manifest, favicon, and refreshed sitemap dates
- **WHEN** `npm run build:prod` completes
- **THEN** `docs/` contains `favicon.ico`, `apple-touch-icon.png`, `icon-48.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, optimized `assets/golden-temple-dawn.jpg` (`1200x630`), and `docs/sitemap.xml` with updated `<lastmod>` dates matching the build date

#### Scenario: Firebase hosting applies caching and security headers
- **WHEN** `firebase.json` is inspected
- **THEN** `hosting.headers` defines immutable long-term caching for hashed JS/CSS bundles, short caching/revalidation for HTML and dynamic JSON, and standard security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`)

### Requirement: ESLint Flat Configuration

The repository SHALL use an ESLint v10-compatible flat config (`eslint.config.mjs`) so `npm run lint` executes without legacy `.eslintrc` errors.

#### Scenario: Lint command runs cleanly
- **WHEN** `npm run lint` executes
- **THEN** ESLint parses TypeScript and Angular HTML templates via `eslint.config.mjs` without failing on missing flat config
