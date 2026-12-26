# Proposal

## Why

Firebase deployment currently fails with `ENOENT` when the ignored `public/assets/config/app-settings.local.json` file is absent. This file is intended for optional local Firebase overrides, while the tracked app settings already provide Firebase configuration for deployment.

## What Changes

- Make the local Firebase settings override optional in the Firebase deployment script.
- When the local file is absent, retain the Firebase configuration already present in the built app settings and report that the override was not applied.
- Continue to fail explicitly for malformed local JSON or missing/invalid build output rather than hiding configuration errors.
- Clarify Firebase deployment setup documentation to explain the optional override and fallback.

**In scope:** Firebase deployment tooling and its setup documentation.

**Out of scope:** Application runtime settings behavior, Firebase credentials or project values, build output layout, other deployment scripts, and UI changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a deployment-tooling behavior change and does not alter application requirements. The change opts out of delta specs with `skip_specs: true`.

## Impact

- **Affected files:** `scripts/deploy-firebase.js` and the Firebase deployment section of `README.md`.
- **Capabilities:** No existing capability spec is affected; the `settings-config` contract concerns application settings loading, not the deployment override file.
- **Common styles, Settings schema, and i18n:** No changes expected.
- **ADA/WCAG 2.1 AA:** No UI or accessibility behavior changes.
- Preserve the current behavior when a valid local override exists. If it does not exist, deploy with the Firebase settings already in the build output; do not generate or commit a local configuration file.
