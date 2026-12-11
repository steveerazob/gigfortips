# [DEPENDENCY RFC] expo-linear-gradient

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ~58.0.4 (SDK 58 line, chosen by `npx expo install`)
- **License:** MIT

## Problem

Some brand surfaces use a gradient as a background. React Native has no gradient style.

## Options considered

| Option                    | Pros                         | Cons                                              |
| ------------------------- | ---------------------------- | ------------------------------------------------- |
| Image with the gradient   | No dependency                | Blurry or banded on some screens; fixed size      |
| react-native-svg gradient | Already installed            | More code for a simple background                 |
| expo-linear-gradient      | One component, any size      | One more Expo module                              |

## Decision

expo-linear-gradient for decorative backgrounds only.

## Security and privacy

- Native view; no data, no network.

## Cost

- Included in Expo Go. Works in Expo Go: yes. Maintained by Expo.

## Risks and mitigations

| Risk                                  | Mitigation                                                  |
| ------------------------------------- | ----------------------------------------------------------- |
| Text on a gradient loses contrast     | Text sits on the darkest part; contrast checked in the audit |

## How to remove it

Find uses with `git grep -l expo-linear-gradient`. Replace with a solid brand color.
