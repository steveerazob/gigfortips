# [DEPENDENCY RFC] axios

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ^1.21.1 (exact build pinned in package-lock.json)
- **License:** MIT

## Problem

Every request needs the same four jobs the course describes for a resilient client (ch. 8.9):
add the Authorization header, time out, refresh an expired token once and repeat the request,
and turn failures into a typed error. On top of that, C1 needs a single-flight refresh: when five
requests get a 401 at the same time, only one refresh call may go out (refresh tokens rotate, and
reusing one revokes the whole family).

## Options considered

| Option                              | Pros                                                     | Cons                                                                              |
| ----------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `fetch` + our own client (ch. 8.9)  | No dependency; what the course builds                    | Timeout, interceptors and error shape all hand-written and hand-tested            |
| axios                               | Request/response interceptors, built-in timeout, `AbortSignal`, one error type | One more dependency (about 13 KB gzipped); must be kept updated |
| ky                                  | Small, fetch-based, hooks                                | Less common in React Native; fewer examples for our refresh flow                  |

## Decision

axios. Interceptors are exactly the place for "add the header" and "refresh once, then retry",
and its timeout and error object remove code we would otherwise have to test ourselves. The rest
of the app never sees axios: `httpClient.ts` returns our own `Result<T, HttpError>`.

## Security and privacy

- Pure JavaScript. Talks to the network: only to our own API base URL.
- A separate `refreshClient` (no interceptors) calls `/auth/refresh`, so a refresh can never trigger
  another refresh in a loop.
- The Bearer token is added per request from SecureStore-backed storage; it is never logged.
- axios has had security advisories in the past, so it is checked with `npm audit` (see
  `docs/security-audit.md`) and updated with a normal `npm install`, never `npm audit fix --force`.

## Cost

- About 13 KB gzipped, no native code. Works in Expo Go: yes.
- Very widely used, actively maintained, frequent releases.

## Risks and mitigations

| Risk                                | Mitigation                                                                  |
| ----------------------------------- | --------------------------------------------------------------------------- |
| A future vulnerability              | `npm audit` before each release; lockfile pins the exact build              |
| Refresh storm after the app sleeps  | Single-flight refresh; each request retries at most once (`_retried` flag)  |
| Request hangs on weak Wi-Fi         | Timeout on every request; maps to `unavailable`, never to "logged out"      |

## How to remove it

Used only in `src/data/remote/httpClient.ts`. Rewrite `request()` and the refresh logic on top of
`fetch` + `AbortController` as in the course (ch. 8.9); repositories keep calling `request()`.
