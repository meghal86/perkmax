# PerkMax vNext — foundation preview

Owner mandate: operate without new paid services or API charges unless the owner approves. First validate with free users. Do not alter the old Flutter prototype or expose credentials.

## Run
Node 24 recommended. The pure TypeScript engine has zero dependencies and can be tested without installing packages:
```sh
npm test
```
For mobile development on a suitable machine:
```sh
npm install
npx expo install --fix
npm run typecheck
npm start
```
Expo SDK 58 / React Native 0.88 baseline; verify the actual package resolution before a release. This workspace did not install the native dependencies or build a binary. The fixture UI is an explicitly labeled demo, not financial advice. No API calls or paid services.

## Architecture decision
TypeScript pure engine; Expo React Native with native development builds for permissions, notifications and background tasks. Keep the old Flutter repo branches intact. A web acquisition surface can consume the same core. Native adapters after a real-device feasibility spike. No cloud dependency in the core. No speculative Rust, Kafka or vector DB.

## Critical blockers before beta
- Revoke the exposed legacy Gemini key in the provider console and review usage. Never embed any replacement in a mobile binary or git history.
- Build issuer-sourced, effective-date, channel-specific rules with evidence, card acceptance and reward-currency conversion. Current rules are fictional fixtures, and never produce production results.
- Implement typed real merchant identity, licensed POI data, consent, encrypted wallet storage, rule signing, replay evidence and tested expiry handling.
- Expand engine to account for multiple applicable clauses, fees, protections, offers, and amount-independent decisions with uncertain caps. No claim of calibrated confidence or proven accuracy.
- Add backend-only AI parsing and validated engine explanation. No external LLM is required for the demo.
- Implement platform-specific opt-in Autopilot, no lock-screen timing promises. Test permissions, battery, suppress duplicates and privacy.
- Remove legacy mock balances, savings, insecure claims, and coordinate logging; do not distribute legacy app.
- Set up CI, dependency pinning via a committed lockfile, independent verified golden scenarios and physical device tests before inviting real customers.

## Tests
15 deterministic tests cover no fabricated verified data, empty and missing wallet rules, channel ambiguity, exclusions, cap exhaustion, ties, and order independence. CI configuration is pending; native build, accessibility, performance and live venue evaluation are still pending.
