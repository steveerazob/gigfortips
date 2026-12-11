# [DEPENDENCY RFC] react-native-svg

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** 15.16.0 (exact, the version Expo SDK 58 expects)
- **License:** MIT

## Problem

Vector graphics must stay sharp at any screen density, and the QR code (RFC 0017) is drawn as SVG.

## Options considered

| Option            | Pros                         | Cons                                         |
| ----------------- | ---------------------------- | -------------------------------------------- |
| PNG images        | No dependency                | Blurry when scaled; one file per size        |
| react-native-svg  | Standard SVG in React Native; required by the QR library | Native module         |

## Decision

react-native-svg, the standard SVG renderer for React Native, included in Expo Go.

## Security and privacy

- Native rendering; draws only SVG we create in code. We never render SVG downloaded from the
  network, so untrusted SVG content is not a concern.

## Cost

- Included in Expo Go. Works in Expo Go: yes.
- Maintained by Software Mansion; very widely used.

## Risks and mitigations

| Risk                                   | Mitigation                                               |
| -------------------------------------- | -------------------------------------------------------- |
| Version mismatch with Expo Go          | Installed with `npx expo install`, checked with `--check` |

## How to remove it

Used directly where we draw SVG (`git grep -l react-native-svg`) and indirectly by
react-native-qrcode-svg. Removing it also removes the QR share screen.
