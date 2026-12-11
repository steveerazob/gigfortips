# [DEPENDENCY RFC] zustand

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ^5.1.0 (exact build pinned in package-lock.json)
- **License:** MIT

## Problem

A few pieces of app-wide client state change often and are read by many screens: the session
(signed in, signed out, checking), the toast message, and whether the app is locked (C4.2).
Some code outside React also needs them, such as the mutation defaults that show a toast after
a restart.

## Options considered

| Option                      | Pros                                       | Cons                                                                  |
| --------------------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| React Context               | Built in                                   | Every consumer re-renders on any change (course ch. 8.3)              |
| Our own store (ch. 8.4)     | No dependency; shows how stores work       | We would maintain subscriptions and selectors ourselves               |
| Redux Toolkit               | Mature, devtools                           | Much more code for three small stores                                 |
| zustand                     | Tiny, selectors, `getState()` outside React | Global state is easy to overuse                                       |

## Decision

zustand, the course's choice for frequently changing app-wide state (ch. 8.5, table 8.3).
Server data stays in TanStack Query; zustand only holds client state.

## Security and privacy

- Pure JavaScript, no network, nothing written to disk (we do not use its `persist` middleware:
  secrets go to SecureStore).
- The session store holds the user object in memory only; tokens never enter a store.

## Cost

- About 1 KB gzipped, no native code. Works in Expo Go: yes.
- Maintained by pmndrs; very widely used.

## Risks and mitigations

| Risk                                       | Mitigation                                                        |
| ------------------------------------------ | ----------------------------------------------------------------- |
| Server data copied into a store and stale  | Rule in CLAUDE.md: server data lives in TanStack Query only        |
| Needless re-renders                        | Components read through selectors (`useStore((s) => s.x)`)         |

## How to remove it

Used in `src/presentation/session/sessionStore.ts`, `src/presentation/toast/toastStore.ts` and
`src/presentation/lock/appLockStore.ts`. Replace with the hand-written store from ch. 8.4 or with
Context for values that rarely change.
