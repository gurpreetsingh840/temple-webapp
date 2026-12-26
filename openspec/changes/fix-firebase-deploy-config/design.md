# Design

## Context

See [proposal.md](./proposal.md). `scripts/deploy-firebase.js` reads the ignored local override before deployment, and its absence currently aborts the script. Production build settings are copied to the Firebase hosting directory by the existing build/postbuild flow.

## Goals / Non-Goals

**Goals:**

- Preserve the built Firebase settings when the optional local override does not exist.
- Preserve override behavior when the local file exists.
- Keep invalid JSON and missing build output as explicit deployment failures.

**Non-Goals:**

- Changing Firebase settings in application code, the AppSettings schema, or deploy targets.
- Creating, checking in, or populating a local configuration file.

## Decisions

- Check whether the local override exists before reading it. If present, parse it and apply its `firebase` object as today. If absent, log a clear message and leave the built configuration unchanged.
- Keep parsing and build-output errors fatal. Treating every filesystem error as "no override" could conceal a broken build or invalid configuration.
- Update the Firebase deployment section in `README.md` so deployers know the ignored local file is optional and the checked-in built settings are used when it is absent.
- This change only touches a Node deployment script and documentation. No `core/config`, `core/i18n`, `core/services`, `shared/ui`, `features`, or `src/styles/` boundary, CSS, AppSettings schema, locale namespace, or accessibility interaction is changed.

## Risks / Trade-offs

- [The built Firebase values may not target the deployer's intended project] -> Document that a local override is needed to select different values; do not silently invent or substitute credentials.
- [A malformed present override can still block deployment] -> Keep the failure explicit so deployment does not proceed with accidental configuration.

## Migration Plan

No migration is required. Deployments with a valid local override continue to use it. Deployments without one use the Firebase settings bundled with the build. Rollback consists of restoring the previous required-file behavior if the optional fallback is not desired.

## ADA Verification Checklist

- Keyboard flow: not applicable; no interactive UI changes.
- Focus management: not applicable; no dialogs, drawers, or focusable UI changes.
- ARIA roles and labels: not applicable; no rendered content changes.
- Light/dark contrast: not applicable; no styles or visual output changes.
