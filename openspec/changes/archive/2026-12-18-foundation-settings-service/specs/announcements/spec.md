# Spec Delta: announcements

## MODIFIED Requirements

### Requirement: Banner Loading and Caching

The system SHALL await `AppSettingsService.loadSettings()` before loading announcement banners from the configured `banners.dataUrl` (`public/assets/data/banners.json`) and caching the payload in `localStorage` (`bannerData`, `bannerCacheTime`) for `banners.cacheTimeoutSeconds`.

#### Scenario: Cache hit within cache timeout
- **WHEN** `BannerService` initializes after settings load and `bannerData` exists in `localStorage` with age less than configured `banners.cacheTimeoutSeconds`
- **THEN** the service emits cached banners without issuing an HTTP request

#### Scenario: Cache miss or expiration
- **WHEN** `bannerData` is missing or older than configured `banners.cacheTimeoutSeconds`
- **THEN** the service awaits settings, fetches JSON from configured `banners.dataUrl`, stores `bannerData` and `bannerCacheTime` in `localStorage`, and emits the loaded banners
