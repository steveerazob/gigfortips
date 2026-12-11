# [DEPENDENCY RFC] react-native-qrcode-svg

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ^6.3.57 (exact build pinned in package-lock.json)
- **License:** MIT

## Problem

The owner of an open gig needs to show it as a QR code (C4.3) so it can be screenshotted, printed
or posted on a campus board.

## Options considered

| Option                         | Pros                                   | Cons                                                                       |
| ------------------------------ | -------------------------------------- | -------------------------------------------------------------------------- |
| Write our own QR encoder       | No dependency                          | QR needs Reed-Solomon error correction and masking: easy to get wrong      |
| A web API that returns a QR image | No code                             | Sends gig ids to a third party; needs the network (breaks offline)         |
| react-native-qrcode-svg        | Local, uses react-native-svg (already installed), widely used | Pure JS encoder is slower for huge codes (ours are tiny) |
| react-native-qrcode-styled     | Very customizable                      | Smaller community                                                          |

## Decision

react-native-qrcode-svg. The code is generated on the phone, so it works offline and no data
leaves the device. Navy on white, error correction level M.

## Security and privacy

- Pure JavaScript on top of react-native-svg; no network.
- The QR contains only `gigfortips://gig/<id>`: no names, no email, no tokens.
- Only the owner of an open gig can open the share screen (`canShareGig`).

## Cost

- Small pure-JS package plus its QR encoder dependency. Works in Expo Go: yes.
- The extra Metro setup in its README applies to React Native below 0.75; SDK 58 does not need it.

## Risks and mitigations

| Risk                              | Mitigation                                                      |
| --------------------------------- | --------------------------------------------------------------- |
| Package becomes unmaintained      | Used in one screen; easy to swap (see below)                    |
| Code unreadable when printed      | High contrast, quiet zone, error correction M                   |

## How to remove it

Used only in `src/app/share/[id].tsx`. Replace with react-native-qrcode-styled, or remove the
share button from the gig detail.
