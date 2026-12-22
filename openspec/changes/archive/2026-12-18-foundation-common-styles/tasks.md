# Tasks

## 1. Common Styles Tokens, Themes, and Base Foundation

- [x] 1.1 Create `src/styles/tokens.css` with font stacks, layout sizing, spacing, radii (`--radius-sm` through `--radius-pill`), shadows (`--shadow-sm`, `--shadow-soft`, `--shadow-lift`), z-index scale, and easing variables; verify all existing tokens from `src/styles.css` are preserved.
- [x] 1.2 Create `src/styles/themes.css` with `[data-theme='light']` and `[data-theme='dark']` semantic tokens including new AA-contrast tokens for banners (`--banner-*`), status alerts (`--status-error-*`), quote callouts (`--callout-*`), date badges (`--date-badge-*`), hero frames, and social links (`--social-link-*`).
- [x] 1.3 Create `src/styles/base.css` with `@layer base` resets, typography (`h1`–`h6`, `p`, `li`, `a`), `:focus-visible` outline, `44×44px` minimum interactive target sizing, `.skip-link`, and `.sr-only`; verify ADA focus, contrast, and target-size rules match `design.md`.

## 2. Layout, Shared Primitives, Motion, and Entrypoint

- [x] 2.1 Create `src/styles/layout.css` with container utilities (`.page-container`, `.content-container`, `.section-container`, `.content-narrow`), `.grid-2-cols`, `.grid-3-cols`, `.service-detail-layout`, and responsive breakpoints.
- [x] 2.2 Create `src/styles/components.css` with `@layer components` shared primitives (`.card`, `.surface-card`, `.card-gradient`, `.card-header`, `.card-list-container`, `.callout-quote`, `.gregorian-date`, `.btn-*`, `.link-arrow`, `.link-base`, `.icon-circle*`, `.pill`, `.section-eyebrow`, `.glass-panel`, `.grain`, `.banner-bar*`, `.status-alert*`, footer primitives, and the transitional Tailwind color bridge).
- [x] 2.3 Create `src/styles/motion.css` with `.reveal` scroll-reveal classes and `@media (prefers-reduced-motion: reduce)` overrides.
- [x] 2.4 Update `src/styles.css` to import Tailwind layers and `src/styles/{tokens,themes,base,layout,components,motion}.css` in cascade order, and confirm no AppSettings schema or LocaleService changes are required in this foundational step.

## 3. Verification

- [ ] 3.1 Run `npm run lint` and confirm zero ESLint/Prettier errors. (Blocked by pre-existing repo ESLint 10 config mismatch: `.eslintrc.json` present without `eslint.config.*`; `npx prettier --check "src/styles/**/*.css" "src/styles.css"` and `npx tsc --noEmit` both pass.)
- [x] 3.2 Run `npm run build` and `npm run build:prod` and verify clean compilation with CSS within budget and no PostCSS `@import` warnings.
- [x] 3.3 Run `npm test -- --watch=false --browsers=ChromeHeadless` (or headless test command available in environment) and verify existing unit tests pass.

## Workflow follow-up

- Run `openspec validate foundation-common-styles --strict` after completing tasks.
- Archive `foundation-common-styles` and sync `common-styles` spec into `openspec/specs/common-styles/spec.md` once verified.
