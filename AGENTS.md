# Engineering Guardrails for `temple-webapp`

All human contributors and AI coding agents MUST follow these rules when working in this repository.

## 1. Spec First -> Code Second

- **Never modify files under `src/`** until a corresponding OpenSpec change exists under `openspec/changes/<name>/` and passes `openspec validate <name>`.
- Standard workflow:
  1. Create or update a change: `openspec new change <name>` (or use the OpenSpec propose workflow).
  2. Author `proposal.md`, delta `specs/<capability>/spec.md`, `design.md`, and `tasks.md` following `openspec/config.yaml`.
  3. Validate the change with `openspec validate <name>`.
  4. Implement the approved `tasks.md` in `src/`, verify tests/lint/build, and archive when complete.
- **Zero-behavior refactors & tooling**: Changes that alter zero observable behavior (e.g., pure file moves, build scripts, lint/CI config) MUST set `skip_specs: true` in `openspec/changes/<name>/.openspec.yaml` while still documenting scope in `proposal.md` and `tasks.md`.

## 2. Mandatory Architecture & Quality Compliance

Every change touching `src/` or `public/assets/` MUST comply with [`openspec/architecture.md`](openspec/architecture.md):

1. **ADA / WCAG 2.1 AA**:
   - Semantic landmarks, single `<h1>`, monotonic headings (`h1` -> `h2` -> `h3`), no click handlers on `<div>`/`<span>`.
   - Full keyboard navigation (`Tab`, `Enter`/`Space`, `Escape`, `Arrow` keys) and programmatic focus management (focus trap + focus restoration on modal/drawer close).
   - WCAG AA contrast in both light and dark themes, `>= 44×44px` interactive targets, `aria-hidden="true"` on decorative icons/SVGs, descriptive links (`target="_blank"` announces new tab), `role="status"`/`aria-live` for dynamic states, and `prefers-reduced-motion` support.
2. **Common Styles (`src/styles/`)**:
   - Put design tokens, theme variables, and reusable component primitives in `src/styles/`.
   - Component CSS (`*.component.css`) is for **layout only** - no hardcoded hex/rgb colors, no duplicated card/button/heading rules, and no unmapped Tailwind dark-mode color classes.
3. **Settings-Driven Content (`AppSettingsService`)**:
   - All temple identity, address/phone/email, sevadars directory, weekly hours/timings, social/donation links, banner config, and feature flags MUST come from `AppSettingsService` (backend-swappable via `SettingsDataSource`).
4. **Server-Ready i18n (`LocaleService`)**:
   - All user-facing strings - including copy, navigation labels, button text, form labels/errors, `aria-label`s, page titles, loading/empty/error states, and locale-aware dates - MUST be resolved via async locale keys (`LocaleService` / `TranslatePipe`).
5. **Punctuation**:
   - Never use em dashes (Unicode U+2014) in code, templates, locale files, data, or documentation. Always use a standard hyphen dash (`-`) instead.

## 3. Baseline Verification

Before concluding any implementation change in `src/`:
- Run `npm run lint`
- Run `npm run build` (and `npm test` where applicable)
- Run `openspec validate <name>`
