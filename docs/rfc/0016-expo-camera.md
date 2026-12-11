# [DEPENDENCY RFC] expo-camera

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ~58.0.14 (SDK 58 line, chosen by `npx expo install`)
- **License:** MIT

## Problem

Students should open a gig by scanning its QR code, for example one printed on a campus board
(C4.3). We need a camera preview that reads QR codes.

## Options considered

| Option                        | Pros                                         | Cons                                                         |
| ----------------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| expo-barcode-scanner          | Simple                                       | Deprecated and removed from the Expo SDK; expo-camera replaces it |
| react-native-vision-camera    | Very capable, fast                           | Needs a dev build; does not run in Expo Go                   |
| expo-camera (`CameraView`)    | Preview + barcode scanning built in; Expo Go | Only one preview may be active at a time                     |

## Decision

expo-camera with `barcodeScannerSettings={{ barcodeTypes: ["qr"] }}`. Only QR codes are read,
and only while the scanner screen is visible.

## Security and privacy

- Native module. Frames are processed on the device; nothing is recorded, saved or uploaded.
- The QR content is untrusted input: `parseGigLink` accepts only `gigfortips://gig/<id>` with an
  allow-listed id (letters, digits, `-`, `_`, max 64). This blocks phishing links and path
  traversal; the repository also encodes the id and the server checks visibility (404).
- Permission asked in context, after explaining why; "Open settings" if it can't be asked again.
- `recordAudioAndroid: false` in app.json: we never record video, so no microphone permission
  (least privilege).
- The camera is mounted only while the screen is focused, the app is in the foreground and the
  app is not locked.

## Cost

- Included in Expo Go. Works in Expo Go: yes. Maintained by Expo.

## Risks and mitigations

| Risk                                    | Mitigation                                                     |
| --------------------------------------- | -------------------------------------------------------------- |
| Callback fires many times per code      | A ref locks after the first scan                               |
| Malicious QR                            | Strict allow-list parser; nothing outside our format is opened |
| Camera left running (battery, privacy)  | Unmounted on blur, in background and while locked              |
| Permission denied forever               | "Open settings" path; the rest of the app works without it     |

## How to remove it

Used only in `src/app/scan.tsx` (and the permission hook in `useScanViewModel.ts`). Remove the
Scan button in Home; sharing a gig as QR still works.
