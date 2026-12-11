# [DEPENDENCY RFC] expo-secure-store

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ~58.0.3 (SDK 58 line, chosen by `npx expo install`; exact build pinned in package-lock.json)
- **License:** MIT

## Problem

The rubric requires tokens in the iOS Keychain / Android KeyStore, with zero plaintext secrets.
We also need a safe place for the cache encryption key (C2), the offline user snapshot and the
app-lock preference (C4.2). AsyncStorage and SQLite are plain files inside the app sandbox: readable
from a backup or a rooted device.

## Options considered

| Option                         | Pros                                                     | Cons                                                                    |
| ------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------------------- |
| AsyncStorage                   | Simple key-value API                                     | Plaintext on disk. The course (ch. 10.2) says never for secrets         |
| Encrypt ourselves into SQLite  | One storage engine                                       | Where would the key live? The key itself needs a secure store           |
| expo-secure-store              | Keychain (iOS) / KeyStore-backed encryption (Android), Expo Go | Small values only (about 2 KB per item); async API                 |
| react-native-keychain          | Keychain/KeyStore, more options                          | Needs a dev build; does not run in Expo Go                              |

## Decision

expo-secure-store. It is the tool the course uses for tokens (ch. 8.8, ch. 10.2), runs in Expo Go,
and keeps every secret in hardware-backed OS storage. Large data (the cache) is encrypted with a key
that lives here (see RFC 0001).

## Security and privacy

- Native module from the Expo SDK; no network access.
- Stores: `gigfortips.session` (access + refresh token, one JSON item), `gigfortips.cache_key`
  (32-byte key, hex), `gigfortips.user` (offline snapshot: id, name, email), `gigfortips.app_lock`
  (user id + flag).
- All items are deleted on sign-out (crypto-shredding: without the key the cache is unreadable).
- Values are validated when read back; anything malformed is treated as missing (or, for the app
  lock, fail closed: the app locks).

## Cost

- Native module included in Expo Go and every Expo build. No bundle cost worth measuring.
- Maintained by Expo, released with every SDK.
- Works in Expo Go: yes.

## Risks and mitigations

| Risk                                     | Mitigation                                                           |
| ---------------------------------------- | -------------------------------------------------------------------- |
| Item too large                           | Only small values stored; the cache goes to SQLite, encrypted        |
| Read fails (device keystore error)       | Session: user signs in again. App lock: fail closed                  |
| Values survive a reinstall on iOS        | Session is validated with the server; stale data is replaced         |
| A bug logs a token                       | Tokens never printed; `__DEV__` logs only print sizes and outcomes   |

## How to remove it

Used in `src/data/local/tokenStorage.ts`, `src/data/local/cacheCrypto.ts`,
`src/data/local/userSnapshot.ts` and `src/data/local/appLockPreference.ts`
(check with `git grep -l expo-secure-store`). Replace with react-native-keychain in a dev build;
the rest of the app only sees the repository interfaces.
