# announcements Specification

## Purpose

Displays dismissible, time-windowed announcement banners across the application using configuration from `AppSettingsService` and banner items loaded from `public/assets/data/banners.json`.

## Requirements

### Requirement: Banner Loading and Caching

The system SHALL await `AppSettingsService.loadSettings()` before loading announcement banners from the configured `banners.dataUrl` (`public/assets/data/banners.json`) and caching the payload in `localStorage` (`bannerData`, `bannerCacheTime`) for `banners.cacheTimeoutSeconds`.

#### Scenario: Cache hit within cache timeout
- **WHEN** `BannerService` initializes after settings load and `bannerData` exists in `localStorage` with age less than configured `banners.cacheTimeoutSeconds`
- **THEN** the service emits cached banners without issuing an HTTP request

#### Scenario: Cache miss or expiration
- **WHEN** `bannerData` is missing or older than configured `banners.cacheTimeoutSeconds`
- **THEN** the service awaits settings, fetches JSON from configured `banners.dataUrl`, stores `bannerData` and `bannerCacheTime` in `localStorage`, and emits the loaded banners

### Requirement: Active Date Filtering and Dismissal Persistence

The system SHALL emit only banners whose `startDate` through `endDate` window includes the current timestamp and whose dismissal timestamp in `localStorage` (`dismissedBanners`) is absent or older than `banners.dismissTimeoutSeconds`, and `BannerComponent` SHALL render them in a live-region banner region docked beneath the sticky header without overlapping header controls.

#### Scenario: Active non-dismissed banner displays in shell
- **WHEN** `BannerService.getBanners()` emits at least one active banner
- **THEN** `BannerComponent` renders a dismissible banner with localized message/link text, optional localized `"Learn More"` `routerLink` when `banner.link` is set, a type-appropriate semantic style, and an accessible dismiss button

#### Scenario: User dismisses a banner
- **WHEN** the user clicks the banner dismiss button
- **THEN** `BannerService.dismissBanner(banner.id)` records the current Unix timestamp in `localStorage['dismissedBanners']` and `BannerComponent` removes that banner from the rendered list

### Requirement: Accessible, Localized, and Reactive Banner Rendering

The system SHALL style banners from configured `type` (`info`, `primary`, `warning`), translate banner labels/messages via locale keys, clean up subscriptions, refresh expired cached feeds, and remove unused shell subscriptions.

#### Scenario: Banner type styling and localization
- **WHEN** active banners include `info`, `primary`, and `warning` types with message keys or fallback messages
- **THEN** each renders with its corresponding shared banner modifier class, localized Learn More/dismiss labels, `role="status"`/`aria-live` semantics, decorative icons `aria-hidden="true"`, and an accessible dismiss name including the banner message

#### Scenario: Cache expiry and dismissed state refresh
- **WHEN** cached banner data is older than `banners.cacheTimeoutSeconds` or all cached banners are expired/dismissed
- **THEN** `BannerService` fetches the configured URL after settings load and emits updated active banners, and destroying `BannerComponent` unsubscribes

## Gaps & Issues Found

### ADA / WCAG 2.1 AA Gaps
- `src/app/shared/components/banner/banner.component.html:1`: Banner container lacks landmark or live-region semantics (`role="region"` / `aria-label` or `aria-live="polite"`).
- `src/app/shared/components/banner/banner.component.html:4-7`: Dismiss `<button>` lacks `type="button"` and `aria-label` (only renders an icon), leaving screen readers without an accessible name.
- `src/app/shared/components/banner/banner.component.html:6`: Decorative `<i class="fa-solid fa-times text-lg">` lacks `aria-hidden="true"`.
- `src/app/shared/components/banner/banner.component.html:14`: Repeated `"Learn More →"` link text lacks banner-specific context when multiple banners are active.

### Hardcoded / Duplicated Styles
- `src/app/shared/components/banner/banner.component.html:3,13`: Uses hardcoded Tailwind color classes (`bg-orange-50 dark:bg-orange-900/50 text-orange-700 dark:text-orange-200`, `hover:text-orange-800 dark:hover:text-orange-300`) not mapped to semantic CSS variables in `src/styles.css`.
- `src/app/shared/components/banner/banner.component.html:1`: `fixed top-20` (`5rem`) mismatches `HeaderComponent` height (`5.25rem` unscrolled / `4.5rem` scrolled), causing overlap before scroll and a gap after scroll.

### Hardcoded Temple Details
- `public/assets/data/banners.json:1-12`: Currently contains only an expired `"spring-2024"` entry (`2024-03-15` to `2024-04-30`), so no banner is active.

### Hardcoded UI Strings & i18n
- `src/app/shared/components/banner/banner.component.html:14`: `"Learn More →"` is hardcoded in English.
- `public/assets/data/banners.json:5`: `message` is a single English-only string with no locale-key or multi-language structure.

### Loading / Empty / Error States & Bugs
- `src/app/shared/services/banner.service.ts:28-53`: `BannerService.loadBanners()` runs in the constructor without awaiting `AppSettingsService.loadSettings()`, reading fallback `cacheTimeoutSeconds` (`3600` vs `18000`) and fallback `dataUrl` during startup races.
- `src/app/shared/components/banner/banner.component.html:3`: `Banner.type` (`'info' | 'primary' | 'warning'`) is ignored in template styling.
- `src/app/shared/components/banner/banner.component.ts:18-20`: Subscription to `getBanners()` is never unsubscribed on destroy.
- `src/app/shared/components/header/header.component.ts:63,96-98`: `HeaderComponent` subscribes to `BannerService.getBanners()` into an unused `banners` signal without cleanup.
