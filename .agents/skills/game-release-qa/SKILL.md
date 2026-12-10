---
name: game-release-qa
description: Review, test, and release browser-based multiplayer and solo games, including RTL onboarding, room flows, gameplay regression, offline behavior, and free-tier deployment safety.
---

# Game release QA

For arcade controls, track every finger by pointer ID and every keyboard press by physical key. Test long presses, two fingers on the same or different controls, cancellation, pause, restart, and tab changes. Keep per-frame DOM writes limited to changed values and bump the offline cache version when gameplay assets change.

1. Inspect the game catalogue and existing tests before changing behavior. Keep navigation, rules, room codes, and existing links compatible.
2. Walk through the fresh-user journey: find a game, understand solo versus multiplayer, create or join, learn controls, make a move, finish and replay. Check invalid input, empty rooms, disconnects, and recovery without losing the player's input.
3. For interface work, use the UI/UX Pro Max project skill. Check RTL text, focus, 44px touch targets, mobile overflow, contrast, and reduced motion. Keep helpful feedback near the initiating control and distinguish errors from success.
4. Prefer deterministic unit tests for game mechanics and integration tests for room state, reconnect, account, and cross-origin behavior. Test edge values and two simultaneous players; do not use production accounts or data for destructive tests.
5. Run the project's build and all automated tests. In Lamma Laab use `npm run test:local`. Perform browser smoke tests when a browser is available; otherwise report the limitation accurately.
6. Review the staged changes and never commit credentials, exports, real user records, generated build output, or unnecessary dependencies. Keep production database selection unchanged until a migration is validated and verified.
7. Publish only the reviewed changes when requested. Verify remote CI and deployment separately from local success. If a hosting setting or authentication is missing, report that blocker without attempting to bypass it.
