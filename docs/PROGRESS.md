# Gigfortips Project Status

Last updated: 2026-12-11

## Project summary

GigForTips is a micro-gig marketplace for Keiser University students (React Native + Expo Go, with our
own Node/Express API in `server/`). Students post small paid jobs, another student accepts, and the
poster marks the gig as done. Rules for working on the code are in `CLAUDE.md`; dependency decisions
are in `docs/rfc/`.

## Features in place

- Accounts: Keiser email only, email verification with a code, password reset, refresh-token rotation.
- Student or staff account, derived from the verified email domain.
- Feed with categories, "New today" carousel, infinite scroll and pull to refresh.
- Post a gig: autosaved draft, live preview, offline outbox with idempotent sending.
- Accept, cancel and mark as done; marking as done asks for the phone's biometrics and works offline.
- Backing out with a reason: the worker can release an accepted gig, and the poster can cancel one.
- My Gigs (posted and working on), public profiles, editable name, DiceBear avatars drawn on the phone.
- Share a gig as a QR code and scan it with the camera.
- Encrypted offline cache (TanStack Query + tweetnacl), app lock, haptics.

## Work log

### 2026-12-11 — Backing out of an accepted gig

- The worker can **release** a gig they accepted ("I don't have time anymore", "I accepted it by
  mistake", "Something came up"). The gig goes back to the feed for other students, the poster
  sees who released it and why, and gets a banner. The same student can't accept it again: the
  server checks it inside the same `UPDATE` that accepts (compare-and-set), and the gig is hidden
  from their feed.
- The poster can **cancel** an accepted gig, but only with a reason ("I don't need it anymore",
  "I solved it another way", "Something came up"). A cancel without a reason still works for an
  open gig; if a student accepted it in the meantime, the server answers 409 instead of cancelling
  something the poster didn't see.
- **10-minute grace window:** if the poster cancels more than 10 minutes after the gig was
  accepted, the worker can rate how they handled it. Before confirming, the sheet tells the poster
  that this will happen. The server decides; the app only warns.
- Both actions need a connection: they change what another student sees, so they are never queued.
- Server: `POST /v1/gigs/{id}/release` and a `reason` body on `/cancel`; `gig_releases` table
  (who, why, when; primary key `gig_id, worker_id`); `cancel_reason` column; `release` in
  `allowedActions`; `cancelReason` and `lastRelease` in each gig; new problems `not-gig-worker`
  (403) and `gig-already-released` (409); reasons are validated as 422 with `#/reason`.
- App: a reason sheet (one choice, the button stays off until you pick), the "Can't do it
  anymore? / Plans changed?" link under the gig's progress, and the timeline shows
  posted → accepted → cancelled.
- Tests: 65 server tests and 42 app tests, including the grace window's boundary values
  (9:59, 10:00, 10:01).

### 2026-12-07 — Performance and structure

- Measured with the React Profiler and the performance monitor before changing anything.
- Avatars are drawn as one image each with expo-image (RFC 0022) instead of dozens of SVG views.
- The encrypted cache is saved after 2 s of quiet and only when the data changed.
- Home grid renders 2 rows first; returning to "All" from a category went from ~250 ms to ~60 ms
  (development mode) by keeping the "All" list alive instead of recreating its cards.
- Outbox: a caller always gets the result of a run that started after its call; waiting messages
  say the real reason (offline, server unavailable, too many posts).
- Tactile press feedback with a spring (`PressableScale`, RFC 0021) and a haptic vocabulary (RFC 0010).
- Branded opening: the native splash is the app's navy (no Expo template), and a short Lottie
  animation (gold briefcase with a shine, ~1.3 s, RFC 0023) plays once when the app is ready, then
  fades into the app. It never blocks more than 3 s and is skipped with "Reduce motion".
- Micro-interactions at the key moments, all with Reanimated (no new packages) and all off with
  "Reduce motion": every loading skeleton breathes (`SkeletonPulse`, one shared pulse instead of
  one copy per skeleton); rating stars light up in a cascade and do a small wave once the rating
  is saved; the profile numbers count up (`useCountUp`); and the big price rolls up or down with
  − / + and the quick prices (not while typing).
- Sign-in screens (Login, Create account, Forgot password, Verify): the brand and then each part
  of the form enter in a short cascade, once (`Enter`); a failed attempt shakes the form and
  vibrates (the ViewModels count failed attempts, the view decides the motion); text fields light
  their border smoothly on focus (all fields in the app); the code boxes pop each digit, show a
  blinking gold caret, and light up gold in a wave when the code is right, just before entering.
  The tagline is Playfair italic, and counting numbers use tabular digits so they don't wobble.
- Demo data (`npm run seed:demo`, see `docs/DEMO.md`): a separate database with 11 believable
  people, 33 campus gigs in every state, 38 ratings and two Top Helpers, created through the real
  services. It refuses to touch the normal database.
- Large screens split into `src/components/home`, `gig`, `post` and `profile`; screens now only compose.
- Success moment: after the server confirms an accept or a completion, a sheet with a drawn check
  mark, a human summary and the next step (email the other student).
- The poster is told in the app when someone accepts their gig: a banner at the top that opens the
  gig. It checks on open, on return, and every 30 s only while the poster has open gigs.

- Gig timeline in the detail: posted → accepted → done (or cancelled), with the time of each step.
  The server now stores `accepted_at`, `completed_at` and `cancelled_at`; older gigs keep only the
  time of their last change.
- Tip guide when posting: "Students usually tip $10–$15 for Tech help", from the median and
  quartiles of real gigs in the last 90 days (`GET /v1/gig-categories/tip-guide`). Categories with
  fewer than 3 gigs are not shown, so no single student's price is exposed.

- Reputation, earned and not bought: when a gig is done, each participant rates the other (1–5
  stars, once per gig, and final: it can't be changed, so nobody can push a score up and down).
  You pick the stars and then tap "Send", so a slip of the finger isn't saved. The server keeps
  the first rating (`ON CONFLICT DO NOTHING`), answers 409 `gig-already-rated` to a different
  score, and treats the same score again as a retry. The poster rates right in the success sheet; the worker
  rates from the gig. Profiles and the people in a gig show "★ 4.9 · 12 gigs done". The average is
  public only after 3 ratings, and "Top Helper" (5+ gigs done, 4.5+ average) is earned
  automatically. Server: `gig_ratings` table, `PUT /v1/gigs/{id}/rating`, `rate` in
  `allowedActions`, `myRating` in each gig and `reputation` in each public profile.

- Code quality: an architecture fitness function (`npm run check:arch`, from *Fundamentals of
  Software Architecture* ch. 6) and an audit with Fowler's smells (`docs/CODE-AUDIT.md`). Layers
  and dependency cycles already pass. Duplicates and hard-coded colors are fixed, every long function
  is split, and `npm run check:arch` passes with 0 errors (it started at 33).
- Tests, planned with Knott's *Hands-On Mobile App Testing* (see `docs/TESTING.md`): 33 app tests
  for the domain rules and use cases (`npm test`, new `test/` folder) and 49 server tests
  (`cd server && npm test`), including a full decision table for `allowedActions`. Each test comes
  from a named technique (boundary values, equivalence classes, state transitions, decision table,
  seeded fuzzing). A mutation check broke each rule on purpose: the tests caught all 38 bugs.
  Manual checks on the phone (network, interruptions, standby, security, rotation) are in
  `docs/QA-CHECKLIST.md`.
- Copy: the lock screen and the App Lock setting say "screen lock" instead of "PIN", since the
  phone may use a pattern or a password.

## Known limits

- No push notifications yet: Expo Go on Android does not support them (a development build is
  needed), and they would send a device token to a third-party push service, which needs approval.
  Until then the poster learns about an acceptance inside the app.

## Installed stack

The base stack from the Expo template is below. Every library added after setup has an RFC in
`docs/rfc/` (see its README for the index); exact versions are in `package.json`.

### Core framework

- Expo `58.1.0`
- Expo Router `58.0.33`
- React `19.3.0`
- React DOM `19.3.0`
- React Native `0.88.1`
- React Native Web `0.21.4`
- TypeScript `6.0.3`

### State and data

- Zustand `5.1.0`
- TanStack React Query `5.108.4`
- Expo SQLite `58.0.18`
- Expo Secure Store `58.0.3`

### Expo and React Native modules

- `@expo/ui`
- `@react-native-community/netinfo`
- Expo Constants
- Expo Crypto
- Expo Device
- Expo Font
- Expo Glass Effect
- Expo Image
- Expo Linking
- Expo Splash Screen
- Expo Status Bar
- Expo Symbols
- Expo System UI
- Expo Web Browser
- React Native Gesture Handler
- React Native Reanimated
- React Native Safe Area Context
- React Native Screens
- React Native Worklets

### Cryptography

- TweetNaCl `1.0.3`

### Development dependencies

- `@types/react`
- TypeScript

Dependency versions are recorded in `package.json` and `package-lock.json`. The top-level npm dependency tree has been verified successfully.

## Current project structure

- `src/domain`: entities, rules, use cases, repository interfaces
- `src/data`: repository implementations, HTTP client, encrypted local storage
- `src/presentation`: ViewModels (hooks), TanStack Query options, stores
- `src/app`: routes (screens) — `(auth)`, `(tabs)` (Home, My Gigs, Profile), gig detail, post, scan, share
- `src/components`: shared pieces, plus one folder per screen (`home`, `gig`, `post`, `profile`)
- `src/composition/container.ts`: the only place that wires implementations
- `server/`: Node/Express 5 API with `node:sqlite`
- `app.json`: app identity, orientation, platform, and plugin configuration
- `assets/`: app icons, splash image, favicon, and Android adaptive icons
- `android/`: generated Android native project
- `package.json`: scripts and dependencies
- `package-lock.json`: npm lockfile
- `tsconfig.json`: strict TypeScript configuration

## Available commands

- `npm install` - install dependencies
- `npm start` - start the Expo development server
- `npm run android` - run the app on Android
- `npm run ios` - run the app on iOS
- `npm run web` - start the web app
- `npm run lint` - run Expo lint
- `npm test` - run the app's unit tests (uses the server's `tsx`, so install the server first)
- `npm run check:arch` - check the architecture rules

## Current status

All core flows work end to end. `npm run check:arch` passes. Pending clean-up: update
`openapi.yaml` with the new endpoints; three files are still over ~300 lines (a warning).
