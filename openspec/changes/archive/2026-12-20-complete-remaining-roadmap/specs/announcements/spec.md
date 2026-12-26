# Spec Delta: announcements

## MODIFIED Requirements

### Requirement: Active Date Filtering and Dismissal Persistence

The system SHALL emit only banners whose `startDate` through `endDate` window includes the current timestamp and whose dismissal timestamp in `localStorage` (`dismissedBanners`) is absent or older than `banners.dismissTimeoutSeconds`, and `BannerComponent` SHALL render them in a live-region banner region docked beneath the sticky header without overlapping header controls.

#### Scenario: Active non-dismissed banner displays in shell
- **WHEN** `BannerService.getBanners()` emits at least one active banner
- **THEN** `BannerComponent` renders a dismissible banner with localized message/link text, optional localized `"Learn More"` `routerLink` when `banner.link` is set, a type-appropriate semantic style, and an accessible dismiss button

#### Scenario: User dismisses a banner
- **WHEN** the user clicks the banner dismiss button
- **THEN** `BannerService.dismissBanner(banner.id)` records the current Unix timestamp in `localStorage['dismissedBanners']` and `BannerComponent` removes that banner from the rendered list

## ADDED Requirements

### Requirement: Accessible, Localized, and Reactive Banner Rendering

The system SHALL style banners from configured `type` (`info`, `primary`, `warning`), translate banner labels/messages via locale keys, clean up subscriptions, refresh expired cached feeds, and remove unused shell subscriptions.

#### Scenario: Banner type styling and localization
- **WHEN** active banners include `info`, `primary`, and `warning` types with message keys or fallback messages
- **THEN** each renders with its corresponding shared banner modifier class, localized Learn More/dismiss labels, `role="status"`/`aria-live` semantics, decorative icons `aria-hidden="true"`, and an accessible dismiss name including the banner message

#### Scenario: Cache expiry and dismissed state refresh
- **WHEN** cached banner data is older than `banners.cacheTimeoutSeconds` or all cached banners are expired/dismissed
- **THEN** `BannerService` fetches the configured URL after settings load and emits updated active banners, and destroying `BannerComponent` unsubscribes
