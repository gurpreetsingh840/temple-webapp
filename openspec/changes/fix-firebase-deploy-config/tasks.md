# Tasks

## 1. Optional Firebase Override

- [ ] 1.1 Update `scripts/deploy-firebase.js` so an absent `app-settings.local.json` leaves the built Firebase settings unchanged and emits an informative message; verify missing-file fallback, valid override, and malformed-JSON failure with focused checks.
- [ ] 1.2 Update the Firebase deployment section in `README.md` to document the optional ignored override and the built-settings fallback; verify the instructions match the deployment script.

## 2. Scope and Integration Verification

- [ ] 2.1 Confirm no common style/token, AppSettings schema/data, locale key, or UI/accessibility changes are needed; verify the diff remains limited to deployment tooling, focused checks, and documentation.
- [ ] 2.2 Run `openspec validate fix-firebase-deploy-config`, `npm run lint`, `npm test`, and `npm run build`; verify the change validates and relevant checks pass, recording any unrelated baseline failures.
