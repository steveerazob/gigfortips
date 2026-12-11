# [DEPENDENCY RFC] expo-crypto

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ~58.0.9 (SDK 58 line, chosen by `npx expo install`)
- **License:** MIT

## Problem

We need cryptographically secure random bytes: for the 32-byte cache key, for each 24-byte nonce
(RFC 0001), and for unique ids such as Idempotency-Keys and outbox `op_id`s. `Math.random()` is
predictable and must never be used for these.

## Options considered

| Option                         | Pros                              | Cons                                                         |
| ------------------------------ | --------------------------------- | ------------------------------------------------------------ |
| `Math.random()`                | Built in                          | Not cryptographically secure                                 |
| `crypto.getRandomValues`       | Standard web API                  | Not guaranteed in every React Native runtime                 |
| react-native-get-random-values | Polyfills the standard API        | Needs a native module outside the Expo SDK                    |
| expo-crypto                    | Secure random bytes and UUIDs, Expo Go | Does not encrypt (that is why we also use tweetnacl)    |

## Decision

expo-crypto, from the Expo SDK. tweetnacl's PRNG is wired to it with `nacl.setPRNG`.

## Security and privacy

- Native module; uses the OS secure random generator. No network, no stored data.

## Cost

- Native module included in Expo Go. Works in Expo Go: yes. Maintained by Expo.

## Risks and mitigations

| Risk                                 | Mitigation                                                   |
| ------------------------------------ | ------------------------------------------------------------ |
| Random source unavailable            | Encryption reports unavailable and fails closed (no cache)   |

## How to remove it

Find uses with `git grep -l expo-crypto` (at least `src/data/local/cacheCrypto.ts`). Replace with
`react-native-get-random-values` + `crypto.getRandomValues` in a dev build.
