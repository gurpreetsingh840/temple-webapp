# Design

## Context

GitHub Dependabot reports five open alerts in `package-lock.json` (all scoped to `development` dependencies):

- Alert #365 (medium): `glob` `>= 14.0.0, < 14.0.9` (`GHSA-c2rc-mfgr-7g6v`, patched in `14.0.9`).
- Alert #364 (medium): `glob` `>= 14.0.6, < 14.0.8` (`GHSA-hp5p-9wvv-f553`, patched in `14.0.8`).
- Alert #363 (medium): `tar` `>= 7.0.0, < 8.1.4` (`GHSA-5vw7-xqq4-x9hg`, patched in `8.1.4`).
- Alert #362 (medium): `tar` `>= 8.0.0, <= 8.1.8` (`GHSA-4fq2-59rh-c7cw`, patched in `8.1.9`).
- Alert #360 (high): `tar` `>= 8.0.0, <= 8.1.3` (`GHSA-q6pp-gp3x-fc7h`, patched in `8.1.4`).

Both packages are already pinned via `overrides` in `package.json`:

- `overrides["firebase-tools"].glob` is pinned to `14.0.7` (parent `firebase-tools@15.40.0` declares `^14.0.6`; transitive `exegesis@4.3.0` declares `^10.3.10`).
- `overrides.tar` is pinned to `8.0.4` (parent `firebase-tools@15.40.0` declares `^7.5.21`; transitive `node-gyp@13.2.0` declares `^8.0.2`).

## Goals / Non-Goals

**Goals:**

- Remediate all five open Dependabot alerts using minimal, compatible, same-major override bumps.
- Keep `package-lock.json` reproducible and avoid unrelated package upgrades.
- Confirm `tar` also clears the remaining `<=8.2.0` advisories reported by `npm audit` (including auto-dismissed alert #361).

**Non-Goals:**

- Upgrade `firebase-tools` to major v16 (it still depends on `glob ^14.0.6` and `tar ^8.1.2`).
- Force `glob` to major v15 across `firebase-tools` / `exegesis` (outside `firebase-tools`'s declared `^14.0.6` range).
- Modify `src/`, `src/styles/`, Settings schema, or i18n locale files.

## Decisions

- Bump `overrides["firebase-tools"].glob` from `14.0.7` to `14.0.9`. Both `14.0.7` and `14.0.9` require Node `18 || 20 || >=22`, and `14.0.9` is the latest `14.x` release.
- Bump `overrides.tar` from `8.0.4` to `8.2.3`. Both require Node `>=22` (matching `engines.node`: `^22.22.3 || ^24.15.0 || >=26.0.0`), and `8.2.3` is the latest `8.x` release fixing #360, #362, #363, #361, and all remaining `tar <=8.2.0` advisories.
- Leave `karma@6.4.4`'s `glob@7.2.3` untouched (not flagged by Dependabot or `npm audit`).

## Risks / Trade-offs

- [`glob@14.0.9` updates transitive `minimatch` to `^11.0.8`] -> Re-check `npm ls --all glob tar` and smoke-test `firebase-tools` (`npx firebase --version`).
- [`tar@8.2.3` is two minor bumps ahead of `8.0.4`] -> Same semver major `8.x`, satisfies `node-gyp@13.2.0` (`^8.0.2`), and verified via `npm audit` and `npx firebase --version`.
- [Dependabot alerts remain open on GitHub until the updated lockfile is pushed to `master`] -> Report local verification and remind the user to push/re-check GitHub Dependabot after merge.

## ADA Verification Checklist

- Keyboard flow and focus management: no UI or `src/` changes.
- ARIA roles and labels: no template or component changes.
- Light/dark contrast: no style or token changes.
- Common styles, Settings schema, and i18n locale keys: unchanged.
