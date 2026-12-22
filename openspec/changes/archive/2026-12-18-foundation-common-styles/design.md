# Design: Foundation Common Styles

## Context

See [proposal.md](proposal.md) for motivation and scope. Currently, `src/styles.css` contains 822 lines combining Tailwind directives, CSS variables, base resets, layout grids, component primitives, legacy Tailwind dark-mode bridges, and reduced-motion rules. Angular 21 (`@angular-devkit/build-angular:application`) processes `src/styles.css` through PostCSS (`@tailwindcss/postcss` and `autoprefixer`) and esbuild CSS bundling.

## Goals / Non-Goals

**Goals:**
- Align global styling strictly with the `src/styles/` boundary in `openspec/architecture.md`.
- Extract clean, single-responsibility partials: `tokens.css`, `themes.css`, `base.css`, `layout.css`, `components.css`, and `motion.css`.
- Add missing shared tokens and primitives needed by upcoming roadmap changes (`.callout-quote`, `.grid-3-cols`, `.gregorian-date` light/dark styling, `.sr-only`, `--banner-*`, `--status-error-*`, `--social-link*`, `--shadow-sm`, `.card-header`, `.icon-circle-subtle`, `.status-alert*`, `.banner-bar*`) without altering existing component markup or breaking existing pages.

**Non-Goals:**
- Refactoring individual component `.html`, `.ts`, or `.component.css` files (deferred to changes #4–#10).
- Removing the legacy Tailwind color bridge (`.bg-white`, `.text-gray-*`, `.dark\:text-*`) before components migrate off those classes.
- Introducing Sass/SCSS compilation (plain modern CSS with custom properties + Tailwind `@layer` matches the existing toolchain).

## Decisions

1. **Pure CSS Partials via `@import` over SCSS Migration**
   - *Decision*: Keep `.css` extension and split into `src/styles/*.css` imported at the top of `src/styles.css` (with Tailwind directives in `src/styles/tailwind.css` or after/alongside `@import` so CSS `@import` ordering rules are valid).
   - *Rationale*: `angular.json` and `postcss.config.js` already compile plain CSS + `@tailwindcss/postcss` cleanly with zero dependency changes. Notice CSS specification requires `@import` statements to precede style rules (`@tailwind` is processed by `@tailwindcss/postcss`, so placing `@import './styles/tokens.css';` etc. cleanly or verifying PostCSS import resolution with `npm run build` ensures zero warnings).
   - *Alternative considered*: Converting `src/styles.css` to `.scss`. Rejected because it requires modifying `angular.json` and component `styleUrls` with no functional benefit over native CSS custom properties and `color-mix()`.

2. **Preserve Legacy Utility Bridge in `src/styles/components.css` (or `legacy-bridge.css`)**
   - *Decision*: Keep lines 627–719 of current `src/styles.css` intact inside `src/styles/components.css` (clearly commented as transitional) until feature migrations (#4–#10) remove Tailwind color classes from templates.
   - *Rationale*: Guarantees zero visual regression across untouched pages during step-by-step migration.

3. **Token & Primitive Additions in `src/styles/`**
   - **`tokens.css`**: Add `--shadow-sm`, `--radius-pill: 999px`, `--z-header: 40`, `--z-banner: 30`, `--z-scroll-top: 35`, `--z-modal: 60`, `--z-skip-link: 100`.
   - **`themes.css`**: Add semantic tokens for both `[data-theme='light']` and `[data-theme='dark']`:
     - `--banner-info-bg`, `--banner-info-text`, `--banner-info-border`
     - `--banner-primary-bg`, `--banner-primary-text`, `--banner-primary-border`
     - `--banner-warning-bg`, `--banner-warning-text`, `--banner-warning-border`
     - `--status-error-bg`, `--status-error-text`, `--status-error-border`
     - `--callout-bg`, `--callout-border`, `--callout-text`
     - `--date-badge-bg`, `--date-badge-text`, `--date-badge-accent`, `--date-badge-border`
     - `--hero-image-backdrop`, `--hero-frame-gradient`
     - `--social-link-color`, `--social-link-hover-bg`, `--social-link-hover-color`
   - **`base.css`**: Add `.sr-only` utility class (`position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;`) alongside existing `:focus-visible`, `44×44px` interactive targets, and `.skip-link`.
   - **`layout.css`**: Add `.grid-3-cols` (collapsing to `1fr` below `48rem`) alongside `.grid-2-cols` and `.service-detail-layout`.
   - **`components.css`**: Add shared `.callout-quote`, `.icon-circle-subtle`, `.card-header`, `.gregorian-date` (light + dark via `--date-badge-*`), `.banner-bar` / `.banner-bar--{info,primary,warning}`, and `.status-alert` / `.status-alert--error`.
   - **`motion.css`**: Centralize `.reveal`, `.route-enter` keyframes, and `@media (prefers-reduced-motion: reduce)`.

## AppSettings & i18n Impact

- **AppSettings schema**: No changes in this step.
- **LocaleService namespaces**: No changes in this step.

## ADA Verification Checklist

- [ ] `:focus-visible` outline (`2px solid var(--accent-saffron-bright)`, `3px` offset) preserved in `base.css`.
- [ ] Minimum `44×44px` interactive target rule preserved on `button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])`.
- [ ] `.skip-link` and `.sr-only` helpers present and visually/screen-reader accurate.
- [ ] New light/dark semantic tokens (`--banner-*`, `--status-error-*`, `--callout-*`, `--date-badge-*`, `--social-link-*`) verified for >= 4.5:1 text contrast.
- [ ] `@media (prefers-reduced-motion: reduce)` rule preserved in `motion.css` covering `.reveal` and global animations/transitions.

## Risks / Trade-offs

- **PostCSS `@import` ordering with `@tailwindcss/postcss`** → Verify with `npm run build` and `npm run build:prod` immediately after editing `src/styles.css` so Tailwind layers and partial imports bundle in the expected cascade order.
- **Production CSS bundle budget (`18kB`/`24kB` component style, `550kB`/`1MB` initial)** → Adding new semantic tokens and primitives adds < 2 kB to global CSS; verify `npm run build:prod` stays well below budget.
