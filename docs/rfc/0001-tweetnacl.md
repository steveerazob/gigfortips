# [DEPENDENCY RFC] tweetnacl

- **Status:** Accepted
- **Date:** 2026-12-05
- **Author:** Armand
- **Version pinned:** 1.0.3
- **License:** Unlicense (public domain)

## Problem

The rubric requires local data to be encrypted. We want to keep the TanStack Query cache on the
device so the app opens offline, but gigs, names and earnings must not sit on disk in plaintext.
Expo Go has no built-in symmetric encryption API (expo-crypto only hashes and generates random bytes).

## Options considered

| Option                     | Pros                                                               | Cons                                                                            |
| -------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Write our own crypto       | No dependency                                                      | Never write your own crypto: easy to get subtly wrong                           |
| tweetnacl (secretbox)      | Pure JS, works in Expo Go, tiny, audited, authenticated encryption | Slower than native for large data                                               |
| react-native-quick-crypto  | Native, fast, Node-like API                                        | Needs a dev build; does not run in Expo Go (the professor reviews with Expo Go) |
| expo-sqlite with SQLCipher | Encrypts the whole database file                                   | Needs a dev build and config plugin; not available in Expo Go                   |

## Decision

tweetnacl `secretbox` (XSalsa20-Poly1305). It runs in Expo Go, encrypts AND authenticates
(a modified file fails to decrypt instead of returning garbage), and our cache is small (tens of KB).

## Security and privacy

- Pure JavaScript, no network access, no native code.
- Port of the NaCl/TweetNaCl library by Bernstein et al.; the JS port was audited by Cure53 (2017).
- The 32-byte key comes from `expo-crypto` random bytes and lives only in SecureStore.
- A fresh random 24-byte nonce for every write; a nonce is never reused with the same key.
- `nacl.setPRNG` is wired to `expo-crypto` so tweetnacl never needs `crypto.getRandomValues`.

## Cost

- About 30 KB minified, no native module. Works in Expo Go: yes.
- Stable since 2020 (1.0.3); the algorithm is fixed by design, so few releases are expected.

## Risks and mitigations

| Risk                              | Mitigation                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------- |
| Encryption unavailable at runtime | Fail closed: the cache is simply not persisted. Never plaintext                 |
| Key lost (app reinstalled)        | Cache cannot be decrypted, so it is discarded; data comes from the server again |
| Large cache makes encryption slow | Persist only `gigs` queries, throttle writes to once per second, max age 24 h   |

## How to remove it

Used only in `src/data/local/cacheCrypto.ts`. Replace `seal`/`open` with another authenticated
cipher, or stop persisting the cache (the app still works online).
