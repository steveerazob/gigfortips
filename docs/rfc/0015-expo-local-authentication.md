# [DEPENDENCY RFC] expo-local-authentication

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ~58.0.3 (SDK 58 line, chosen by `npx expo install`)
- **License:** MIT

## Problem

The spec requires a secure interaction with a platform API. "Mark as done" releases a payment,
so the phone should confirm its owner is holding it (step-up check, C4.1). Users can also lock the
whole app (C4.2), so a lost, unlocked phone does not expose their account.

## Options considered

| Option                                   | Pros                                                | Cons                                                                  |
| ---------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------- |
| Ask for the account password again       | No dependency                                       | Slow, people pick weaker passwords; needs the network                 |
| expo-local-authentication                | Fingerprint, face or device PIN; offline; Expo Go   | Face ID does not run in Expo Go on iOS (a dev build is needed)        |
| SecureStore `requireAuthentication`      | Ties the secret itself to biometrics                | Needs extra build setup; a fingerprint change makes keys unreadable   |
| react-native-biometrics                  | Key-pair signing with biometrics                    | Needs a dev build; does not run in Expo Go                            |

## Decision

expo-local-authentication behind a domain port (`DeviceAuth`), implemented in
`LocalDeviceAuth`. Device PIN fallback stays on so nobody is locked out, and a phone with no lock at
all skips the check (documented choice: the session is already authenticated).

## Security and privacy

- Native module. The fingerprint or face never reaches the app: the OS only answers success or an
  error code. No network.
- Works offline, so it combines with the offline "Mark as done" queue (C3.4).
- App lock: only `background` (not `inactive`) starts the 60 s timer, because the prompt itself
  makes the app inactive. Turning the lock on or off requires a successful check.
- `faceIDPermission` is set in app.json for iOS builds.

## Cost

- Included in Expo Go. Works in Expo Go: yes on Android; on iOS Expo Go falls back to the passcode.
- Maintained by Expo.

## Risks and mitigations

| Risk                                | Mitigation                                                               |
| ----------------------------------- | ------------------------------------------------------------------------ |
| Too many failures (lockout)         | Clear message; the user unlocks the phone and tries again                 |
| User cannot pass the lock screen    | "Sign out" escape hatch wipes local data, nothing is exposed             |
| Phone lock removed after enabling   | Check reports "not protected" and the app opens (nothing to verify with) |

## How to remove it

Only `src/data/device/LocalDeviceAuth.ts` imports it. Replace the adapter (for example with
react-native-biometrics in a dev build); use cases and screens do not change.
