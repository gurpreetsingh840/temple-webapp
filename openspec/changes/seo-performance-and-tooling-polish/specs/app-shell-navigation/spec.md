## ADDED Requirements

### Requirement: Lazy Route Boundaries and Minimal Icon Fonts

The system SHALL lazy-load all primary feature routes (including `Home`, `About`, `Gallery`, and `Events`) in `src/app/app.routes.ts` and SHALL NOT load unused external icon font stylesheets such as `Material Icons` in `src/index.html`.

#### Scenario: Primary routes use lazy loadComponent boundaries
- **WHEN** `src/app/app.routes.ts` is inspected and built for production
- **THEN** `Home`, `About`, `Gallery`, `Events`, `Contact`, and all `services/*` routes use `loadComponent` and the initial bundle stays within the configured budget warning threshold
