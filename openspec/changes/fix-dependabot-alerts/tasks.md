# Tasks

## 1. Upgrade the Angular toolchain

- [x] 1.1 Verify the active Node runtime satisfies Angular 22's supported range (`^22.22.3 || ^24.15.0 || >=26.0.0`) with `node --version`; switch to a supported runtime before installing if needed.
- [x] 1.2 Upgrade Angular framework, CLI, CDK, compiler, and build packages together to compatible 22.3.x releases; update TypeScript to the compatible 6.0 range and the `engines.node` floor; verify npm resolves peer dependencies without force or override bypasses.
- [x] 1.3 Regenerate `package-lock.json` and verify `npm ls --all parse5 domutils hono css-what` shows patched versions meeting the floors in `design.md`.

## 2. Verify migration and alert remediation

- [x] 2.1 Review the manifest and lockfile diff; confirm only the coordinated Angular/TypeScript/Node updates and required transitive dependency changes are present, with no unrelated package upgrades.
- [x] 2.2 Confirm `src/styles/` and user-facing UI behavior are unchanged, and no Settings schema/data or locale keys changed; if migration edits are required, verify them against the existing WCAG 2.1 AA and i18n requirements.
- [ ] 2.3 Run the non-mutating lint check (`npx eslint "src/**/*.{ts,html}"`) and unit tests (`npm test -- --watch=false`); resolve regressions caused by this upgrade.
- [x] 2.4 Run `npm run build:prod` on a supported Node runtime and verify the production build succeeds.
- [ ] 2.5 Re-check the six Dependabot alerts and confirm GitHub reports them resolved after the dependency update is available; run `openspec validate fix-dependabot-alerts`.
