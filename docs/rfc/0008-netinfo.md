# [DEPENDENCY RFC] @react-native-community/netinfo

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** 12.0.1 (exact)
- **License:** MIT

## Problem

TanStack Query has to know when the phone is offline, so it pauses queries and mutations instead
of failing them, and resumes them when the network returns (course ch. 9.5). We also need to tell
"the phone has no network" apart from "the server did not answer", so the UI can say
"You're offline" or "Couldn't refresh".

## Options considered

| Option                              | Pros                                       | Cons                                                         |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------------------ |
| Guess from failed requests          | No dependency                              | A server outage would look like "offline"                    |
| expo-network                        | Expo SDK package                           | Same job; the course says either works (ch. 9.5)             |
| @react-native-community/netinfo     | Event listener + one-shot `fetch()`; widely used | One more native module (included in Expo Go)           |

## Decision

NetInfo, forwarded to `onlineManager` once at startup. The course names it as an equal option to
expo-network (ch. 9.5).

## Security and privacy

- Native module; reads connection state only (type, connected, internet reachable).
- No personal data. It may probe a reachability URL to check internet access; no user data is sent.

## Cost

- Native module included in Expo Go. Works in Expo Go: yes.
- Community-maintained, very widely used.

## Risks and mitigations

| Risk                                              | Mitigation                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------- |
| Says "connected" while the server is down         | Errors are classified again: no response + connected = unavailable |
| Flaky state changes                               | TanStack only resumes; nothing destructive happens on an event   |

## How to remove it

Used in `src/presentation/query/nativeEvents.ts` (`connectOnlineManager`) and
`src/data/remote/connectivity.ts` (`isDeviceConnected`). Replace both with `expo-network`.
