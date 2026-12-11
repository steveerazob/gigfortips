# [DEPENDENCY RFC] @tanstack/react-query

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** 5.108.4 (exact, same version as the persist client in RFC 0002)
- **License:** MIT

## Problem

Server data (the feed, My Gigs, the summary, a gig's detail) needs caching, deduplication,
background refetching on focus and reconnect, pagination, retries with backoff, and correct
invalidation after a write. A `useEffect` + `fetch` hook cannot do these well: races, duplicate
requests, no cache between screens (course ch. 9.1).

## Options considered

| Option                       | Pros                                                      | Cons                                                            |
| ---------------------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| Our own fetch hooks          | No dependency                                             | Re-implementing a cache, races, focus/online handling           |
| SWR                          | Small, simple                                             | Weaker mutation and offline story; no persisted paused mutations |
| Redux Toolkit Query          | Powerful, typed                                           | Brings Redux; heavier than we need                              |
| @tanstack/react-query        | Cache, query keys, mutations, `onlineManager`, persistence | Learning curve; must be configured carefully (staleTime, gcTime) |

## Decision

TanStack Query v5, the tool taught in course ch. 9 and ch. 10. It also gives us persisted paused
mutations for offline "Mark as done" (ch. 10.6) and `onlineManager` for offline detection.

## Security and privacy

- Pure JavaScript, no network access of its own: it only calls our repositories.
- The cache holds user data in memory; on sign-out `queryClient.clear()` runs before the
  persisted copy and its key are destroyed.
- Only successful `gigs` queries are persisted, encrypted (RFC 0001, RFC 0002).

## Cost

- About 13 KB gzipped, no native code. Works in Expo Go: yes.
- Maintained by TanStack; very widely used; frequent releases.
- Pinned exactly with the persist client: the two packages must stay on the same version.

## Risks and mitigations

| Risk                                       | Mitigation                                                           |
| ------------------------------------------ | -------------------------------------------------------------------- |
| Two TanStack packages drift apart          | Both pinned with `--save-exact` to the same version                  |
| Too many refetches (battery, server load)  | `staleTime` 30 s, no polling; recovery probe only while unavailable  |
| Writes retried twice                       | Mutations `retry: false`, except idempotent "Mark as done"           |

## How to remove it

Used in `src/presentation/query/*`, the ViewModels, `src/presentation/sync/useOutboxSync.ts` and
`src/composition/cachePersistence.ts`. The domain and data layers do not import it. Replacing it
means rewriting the ViewModels' data loading; use cases and repositories stay the same.
