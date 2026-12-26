# Proposal

## Why

Six open Dependabot alerts affect dependencies resolved by `package-lock.json`. Updating the vulnerable dependency graph to patched releases will remove the reported exposure while preserving the application's existing behavior.

## What Changes

- Upgrade the Angular framework and build toolchain together from version 21 to the compatible 22.3.2 release line. Update TypeScript to the compatible 6.0 line and adjust the Node engine floor as required.
- Regenerate the lockfile so `parse5`, `domutils`, `hono`, and `css-what` resolve to patched versions addressing all six alerts.
- Verify package compatibility, the dependency tree, builds, tests, and the reported Dependabot alerts.

Out of scope: application feature changes, unrelated dependency updates, and broader security hardening. Angular migration fixes required to maintain compatibility with the upgraded framework are in scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The existing specs describe application behavior; this change only remediates vulnerable dependency versions and does not change a spec-level behavior. Therefore this change opts out of specs with `skip_specs: true`.

## Impact

- **Dependencies:** Angular framework/build packages, TypeScript, Node engine metadata, and the transitive dependency graph containing `parse5` (alert #354, patched at 8.1.1), `domutils` (alerts #353, #356, and #359, patched at 4.1.0), `hono` (alert #352, patched at 4.13.26), and `css-what` (alert #347, patched at 8.1.0).
- **Files/systems:** `package.json` and `package-lock.json`; application source only if a compatibility fix is required by Angular 22.
- **Common styles, Settings schema, i18n locale keys, and ADA/WCAG behavior:** no expected changes.
