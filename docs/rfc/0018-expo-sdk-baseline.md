# [DEPENDENCY RFC] Expo SDK 58 baseline (template packages)

- **Status:** Accepted (with an audit pending)
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** the versions `npx expo install --check` reports as compatible with SDK 58
- **License:** MIT (all packages below)

## Problem

`create-expo-app` installs a set of packages the template needs. They were not chosen one by one,
but they are still code we ship, so they must be listed and justified.

## Packages

| Package                          | Why it is here                                              | Used by us?                     |
| -------------------------------- | ----------------------------------------------------------- | ------------------------------- |
| expo, react, react-native        | The runtime                                                 | Yes                             |
| expo-router                      | File-based navigation, protected routes                     | Yes                             |
| react-native-screens, react-native-safe-area-context | Native stack screens; notch and system bars | Yes                    |
| react-native-gesture-handler, react-native-reanimated, react-native-worklets | Gestures and animations used by navigation | Yes (through expo-router) |
| expo-splash-screen, expo-status-bar, expo-system-ui | Startup and system bars                  | Yes                             |
| expo-constants, expo-linking     | App config and deep links (expo-router uses them)           | Yes (through expo-router)       |
| expo-sqlite                      | Encrypted cache and outbox (RFC 0003)                       | Yes                             |
| react-dom, react-native-web      | Web target of the template                                  | No (we ship Android/iOS)        |
| expo-image, expo-symbols, expo-glass-effect, @expo/ui, expo-device, expo-web-browser | Template demo screens | To audit                |

## Decision

Keep what the app or expo-router uses. Audit the "To audit" packages: if `git grep` finds no import
in `src/`, remove them with `npm uninstall` and confirm with `npx expo install --check`. Fewer
packages means a smaller attack surface and fewer `npm audit` findings.

## Security and privacy

- All are maintained by Expo or by the React Native core and community teams and are updated
  together with the SDK.
- Never run `npm audit fix --force` on this project: it once downgraded `expo` and broke Metro
  (see `docs/security-audit.md`). Use `npx expo install --fix`.

## Cost

- Works in Expo Go: yes (the SDK 58 versions are exactly what Expo Go ships).

## Risks and mitigations

| Risk                                   | Mitigation                                                    |
| -------------------------------------- | ------------------------------------------------------------- |
| A package drifts from the SDK version  | `npx expo install --check` before each release                |
| Unused packages widen the attack surface | The audit above                                              |

## How to remove it

The baseline cannot be removed; unused template packages can, one at a time, after `git grep`
confirms nothing imports them.
