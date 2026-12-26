# Tasks: SEO, Performance, Local Discovery, and Tooling Polish

- [x] 1. Validate OpenSpec change (`openspec validate seo-performance-and-tooling-polish --strict`) before modifying `src/`.
- [x] 2. Optimize `public/assets/golden-temple-dawn.jpg` to `1200x630` JPEG, delete unused `public/assets/home_back_ground.jpeg`, generate `src/favicon.ico` + PNG icons (`48`, `180`, `192`, `512`), and add `src/manifest.webmanifest`.
- [x] 3. Update `src/index.html` and `angular.json` (remove unused Material Icons stylesheet, add favicon/apple-touch-icon/manifest links, update `og:image:width`/`height` to `1200`/`630`, add `geo` and `openingHoursSpecification` to baseline JSON-LD).
- [x] 4. Update `AppSettings` model/service/JSON configs (`src/app/core/models/app-settings.model.ts`, `public/assets/config/app-settings.json`, `public/assets/config/app-settings.local.json`) with `1200x630` image dimensions, `geo`, and Sunday `openingHours`, and emit them in `src/app/core/services/seo.service.ts`.
- [x] 5. Convert `HomeComponent`, `AboutComponent`, `ImageGalleryComponent`, and `EventsComponent` routes to lazy `loadComponent` boundaries in `src/app/app.routes.ts`.
- [x] 6. Add localized `contact.hours*`, `contact.faq*`, and `contact.map*` keys to `public/assets/i18n/en.json` and add the accessible Hours & Visitor FAQ card plus lazy-loaded map embed to `src/app/pages/contact/contact.component.{ts,html,css}`.
- [x] 7. Add caching and security headers to `firebase.json`, clean up `src/404.html`, and update `scripts/generate-seo-pages.js` to refresh `<lastmod>` in `docs/sitemap.xml`.
- [x] 8. Migrate `.eslintrc.json` to ESLint v10 flat config (`eslint.config.mjs`).
- [x] 9. Update unit tests (`src/app/core/services/seo.service.spec.ts`, `src/app/core/config/app-settings.service.spec.ts`, `src/app/pages/contact/contact.component.spec.ts`).
- [x] 10. Verify `npm run lint`, `npm run build:prod`, bundle budget, generated SEO HTML/sitemap/manifest/icons, punctuation (no em dashes), and `openspec validate seo-performance-and-tooling-polish --strict`. (Note: headless Karma browser tests still require a Chrome/Chromium binary in this environment.)
