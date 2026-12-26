# Design: SEO, Performance, Local Discovery, and Tooling Polish

## Architecture & Module Boundaries

- **`src/app/app.routes.ts`**
  - Convert eager imports for `HomeComponent`, `AboutComponent`, `ImageGalleryComponent`, and `EventsComponent` to `loadComponent` lazy boundaries per `openspec/architecture.md`.
- **`src/app/core/models/app-settings.model.ts`**
  - Extend `SeoSettings`:
    - `defaultImageWidth: 1200`, `defaultImageHeight: 630`
    - `geo?: { latitude: number; longitude: number }` (defaults: `37.479098`, `-77.517181`)
    - `openingHours?: Array<{ dayOfWeek: string[]; opens: string; closes: string }>` (default Sunday entry `05:30` to `17:00` matching existing Sunday schedule)
- **`src/app/core/services/seo.service.ts`**
  - Emit `geo` (`GeoCoordinates`) and `openingHoursSpecification` (`OpeningHoursSpecification`) inside the `PlaceOfWorship` JSON-LD node when present in `settings.seo()`.
- **`src/app/pages/contact/contact.component.{ts,html,css}`**
  - Add a computed `safeMapEmbedUrl` using `DomSanitizer.bypassSecurityTrustResourceUrl` built strictly from `AppSettingsService.contact()` address fields (`https://maps.google.com/maps?q=...&t=&z=15&ie=UTF8&iwloc=&output=embed`).
  - Add a **Gurdwara Hours & Visitor Guide** `<article class="page-card">` rendering:
    - Sunday schedule summary from `settings.schedules().weeklyRhythm`
    - Native accessible `<details>`/`<summary>` FAQ items (`contact.faq.items.*`) with keyboard-native disclosure behavior and `>= 44px` summary hit targets.
    - Embedded lazy-loaded map (`loading="lazy"`, `referrerpolicy="no-referrer-when-downgrade"`, localized `[title]`) with a direct `Get Directions` fallback link announcing `(opens in new tab)`.
  - Component CSS uses only layout rules and existing theme tokens (`--border-color`, `--bg-subtle`, `--heading-color`, `--text-primary`, `--accent-saffron-strong`).
- **Static Assets & Icons**
  - Resize/crop `public/assets/golden-temple-dawn.jpg` to `1200x630` optimized JPEG.
  - Delete unused `public/assets/home_back_ground.jpeg`.
  - Generate `src/favicon.ico`, `public/apple-touch-icon.png` (`180x180`), `public/icon-48.png`, `public/icon-192.png`, `public/icon-512.png`, and `src/manifest.webmanifest`; include them in `angular.json` and `src/index.html`.
- **`firebase.json`**
  - Add `headers` rules:
    - Long-lived immutable cache for hashed `*.js`/`*.css` bundles (`max-age=31536000, immutable`).
    - Image/icon/font caching (`max-age=604800, stale-while-revalidate=86400`).
    - Short cache for `/assets/config/**`, `/assets/data/**`, `/assets/i18n/**`, `version.json`, and HTML (`max-age=300` / `no-cache` for HTML and `version.json`).
    - Security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`).
- **`src/404.html`**
  - Clean semantic static fallback page with link back to `/`, no `/temple-webapp/` redirect, and zero em dashes.
- **`scripts/generate-seo-pages.js`**
  - Refresh `<lastmod>` values in `docs/sitemap.xml` to the current UTC ISO date (`YYYY-MM-DD`) on each postbuild run.
- **`eslint.config.mjs`**
  - Flat config replacement for `.eslintrc.json` supporting ESLint v10, `@typescript-eslint`, `@angular-eslint`, `@angular-eslint/template`, and `eslint-config-prettier` (while removing `.eslintrc.json` only after verifying `npm run lint` works).

## CSS Tokens & Styling

- Reuse `.page-card`, `.card-gradient-header`, `.card-body`, `.card-list-container`, `.grid-2-cols`, `.heading-2`, `.text-body`, `.link-base`, `.icon-badge`, `.icon-circle`.
- New layout-only selectors in `contact.component.css`: `.hours-faq-grid`, `.hours-list`, `.faq-list`, `.faq-item`, `.map-frame`, `.map-embed`.
- Zero raw hex/rgb colors or duplicated primitives.

## ADA Verification Checklist

- [x] Map `<iframe>` has a localized descriptive `title` and `loading="lazy"`; external directions link announces `(opens in new tab)`.
- [x] FAQ items use native `<details>`/`<summary>` elements for built-in keyboard (`Enter`/`Space`), focus, and expanded-state accessibility.
- [x] `<summary>` hit targets satisfy `>= 44px` minimum height and keep visible `:focus-visible` outlines.
- [x] All decorative Font Awesome icons carry `aria-hidden="true"`.
- [x] Light/dark contrast uses semantic CSS variables (`--bg-surface`, `--text-primary`, `--heading-color`, `--border-color`).
- [x] Heading hierarchy on `/contact` stays monotonic (`h1` -> `h2` -> `h3`).
