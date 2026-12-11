# [DEPENDENCY RFC] expo-haptics

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ~58.0.8 (SDK 58 line, chosen by `npx expo install`)
- **License:** MIT

## Problem

Important outcomes (a gig accepted, marked as done, a failed fingerprint, a valid QR) should be
felt, not only seen: the user may be looking away or the toast may be covered by a thumb.

## Options considered

| Option                 | Pros                                   | Cons                                                    |
| ---------------------- | -------------------------------------- | ------------------------------------------------------- |
| No feedback            | Nothing to maintain                    | Success and failure feel the same                       |
| React Native `Vibration` | Built in                             | One crude buzz; no success / warning / error patterns   |
| expo-haptics           | System haptic patterns (success, warning, error) | One more Expo module                          |

## Decision

expo-haptics, used only for meaningful outcomes, never on every tap.

## Security and privacy

- Native module; no data, no network, no permission needed.

## Cost

- Included in Expo Go. Works in Expo Go: yes. Maintained by Expo.

## Risks and mitigations

| Risk                            | Mitigation                                                     |
| ------------------------------- | -------------------------------------------------------------- |
| Device has no haptic motor      | Calls are fire-and-forget (`void`); nothing depends on them    |
| Overuse becomes noise           | Only success, warning and error outcomes                       |

## How to remove it

Find uses with `git grep -l expo-haptics` (ViewModels and `mutationDefaults.ts`). Delete the calls;
the visible toasts and messages stay.
