# Proposal

## Why

Five open GitHub Dependabot alerts (#360, #362, #363, #364, and #365) affect `glob` and `tar` versions currently pinned by `overrides` in `package.json` and resolved in `package-lock.json`. Updating those two overrides to patched same-major releases resolves all five open alerts while preserving existing application and tooling behavior.

## What Changes

- Update the `firebase-tools.glob` override in `package.json` from `14.0.7` to `14.0.9` (resolves alerts #364 and #365; stays within `firebase-tools@15.40.0`'s `^14.0.6` range).
- Update the top-level `tar` override in `package.json` from `8.0.4` to `8.2.3` (resolves alerts #360, #362, and #363, plus remaining `tar <=8.2.0` advisories reported by `npm audit` including auto-dismissed alert #361; stays within `node-gyp@13.2.0`'s `^8.0.2` range).
- Regenerate `package-lock.json` and verify the resolved tree, lint, unit tests, production build, and `firebase-tools` CLI startup.

Out of scope: application source changes, upgrading `firebase-tools` from v15 to v16, and bumping `glob` to major v15 (outside `firebase-tools`'s `^14.0.6` range). Two additional `npm audit`-only `glob` advisories requiring v15 (`GHSA-ph72-6qx5-m2gq`, `GHSA-w4g8-mp59-hhc3`) are noted as follow-up once `firebase-tools` supports `glob` 15.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Existing specs describe application behavior; this change only updates development dependency overrides to patched releases and opts out of delta specs with `skip_specs: true`.

## Impact

- **Dependencies:** `glob` (under `firebase-tools` / `exegesis`): `14.0.7` -> `14.0.9` (`GHSA-hp5p-9wvv-f553`, `GHSA-c2rc-mfgr-7g6v`); `tar` (under `firebase-tools` / `node-gyp`): `8.0.4` -> `8.2.3` (`GHSA-q6pp-gp3x-fc7h`, `GHSA-4fq2-59rh-c7cw`, `GHSA-5vw7-xqq4-x9hg`, and other `<=8.2.0` advisories).
- **Files/systems:** `package.json`, `package-lock.json`, and this OpenSpec change directory. Zero changes under `src/` or `public/assets/`.
- **Common styles, Settings schema, i18n locale keys, and ADA/WCAG 2.1 AA compliance:** no changes.
