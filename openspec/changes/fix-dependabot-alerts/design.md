# Design

## Context

See [proposal.md](./proposal.md) for the reported advisories and scope. The current dependency tree includes `parse5` 8.0.1, `domutils` 3.2.2, `hono` 4.13.23, and `css-what` 7.0.0. The vulnerable `domutils` and `css-what` versions are constrained by Angular's existing build parser chain. npm identifies the compatible remediation through the Angular 22 build toolchain.

## Goals / Non-Goals

**Goals:**

- Resolve all six reported alerts to their patched releases or a compatible patched parent dependency.
- Keep Angular framework, CLI, compiler, CDK, and build tooling on a mutually compatible 22.3.x release line.
- Keep the lockfile reproducible and limit dependency changes to the Angular migration and necessary vulnerable dependency paths.

**Non-Goals:**

- Change application features, CSS, settings, or localization.
- Upgrade unrelated dependencies or add security tooling.

## Decisions

- Upgrade Angular framework and tooling packages together rather than mixing Angular 21 and 22 packages. Keep the framework, CLI, CDK, compiler, and build package versions aligned on the 22.3.x line so their peer constraints remain valid.
- Move TypeScript to the version range required by the Angular 22 build package and update the package's Node engine floor to `^22.22.3 || ^24.15.0 || >=26.0.0`, matching the supported Angular CLI runtime range.
- Regenerate the lockfile with npm. Do not use `npm audit fix --force` or overrides to bypass peer dependency ranges; the Angular major upgrade provides the compatible parent packages for the patched parser dependencies. For `@angular-devkit/build-angular@22.3.2`'s exact pin on `http-proxy-middleware@4.2.1` (GHSA-hvp5-3mrg-q5hg, patched in `4.2.2`), replace the obsolete `^3.0.0` override with a targeted patch override (`http-proxy-middleware@4.2.1` -> `4.2.2`).
- Confirm resolved versions meet `parse5 >=8.1.1`, `domutils >=4.1.0`, `hono >=4.13.26`, and `css-what >=8.1.0`. Review npm's dependency tree and the six corresponding GitHub alert states.
- Run lint, unit tests, and the production build on a supported Node version. If Angular 22 requires application compatibility changes, keep them limited to necessary migration fixes and verify the affected behavior.

Alternatives considered: directly overriding `domutils` and `css-what` to incompatible majors was rejected because current parent packages declare older major ranges; upgrading Angular and its connected toolchain is the supported remediation. Updating unrelated dependencies is rejected as outside scope.

## Risks / Trade-offs

- [Angular 22 may introduce source or toolchain incompatibilities] -> Apply only migration fixes required by compiler/build failures, then run lint, unit tests, and production build.
- [The active Node runtime may not satisfy Angular 22's engine range] -> Check `node --version` before installation and use a supported Node version; keep the declared engine range aligned with Angular CLI.
- [Lockfile regeneration may update incidental metadata] -> Review the diff and retain only changes needed for the Angular upgrade and patched dependency resolution.
- [Dependabot may not close alerts immediately after changes are pushed] -> Verify the resolved package tree locally and re-check the alerts after the updated lockfile is available to GitHub.

## Migration Plan

No application data migration is expected. Deploy only after validation on a supported Node runtime. If compatibility or validation fails, roll back only the Angular/dependency changes from this change; do not revert unrelated worktree changes.

## Open Questions

None.

## ADA Verification Checklist

- Keyboard flow and focus management: no interactive UI changes; existing flows remain unchanged.
- ARIA roles and labels: no template or component changes.
- Light/dark contrast: no style or color changes.
