# [DEPENDENCY RFC] @tanstack/react-query-persist-client

- **Status:** Accepted
- **Date:** 2026-12-05
- **Author:** Armand
- **Version pinned:** 5.108.4 (must equal @tanstack/react-query)
- **License:** MIT

## Problem

TanStack Query keeps its cache in memory only. When the app is closed and reopened without a
network, the user sees nothing, even though they saw their gigs minutes ago. The rubric asks for
offline memory and state persistence under network loss.

## Options considered

| Option                                  | Pros                                                                      | Cons                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Save each screen's data by hand         | No dependency                                                             | Duplicates TanStack's cache; easy to show stale or wrong data        |
| @tanstack/react-query-persist-client    | Official; dehydrates/hydrates the whole cache; maxAge and buster built in | One more package to keep in version sync                             |
| @tanstack/query-async-storage-persister | Ready-made persister                                                      | Writes plaintext strings; we need our own encrypted persister anyway |

## Decision

Use `persistQueryClient` from the official package with OUR persister (encrypted, in SQLite).
We do not add the async-storage persister: it would store plaintext.

## Security and privacy

- No network access. It only hands the dehydrated cache to our persister.
- We persist only successful `["gigs", ...]` queries; never mutations, never tokens.
- The buster includes the user id, so one user's cache is never restored for another.

## Cost

- Small pure JS package, maintained by the TanStack team with the same release cadence as react-query.
- Works in Expo Go: yes.

## Risks and mitigations

| Risk                                     | Mitigation                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------------- |
| Version drift from @tanstack/react-query | Pin the exact same version; CLAUDE.md rule                                    |
| Restored data older than the server's    | `staleTime` makes it refetch when online; hydrate never overwrites newer data |
| Cache grows                              | maxAge 24 h, gcTime 24 h, only `gigs` queries                                 |

## How to remove it

Used in `src/presentation/query/persistence.ts` and `src/app/_layout.tsx`.
Removing it returns the app to memory-only caching; nothing else changes.
