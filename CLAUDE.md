# CLAUDE.md — Rules for working on GigForTips

These are the rules for anyone (person or AI assistant) writing code in this repository.
They describe HOW we build, not what was built. Progress notes go in `docs/PROGRESS.md`, never here.

## Product

GigForTips is a micro-gig marketplace for Keiser University students: post a small paid job,
another student accepts it, the poster marks it as done. React Native + Expo (Expo Go),
with our own Node/Express API in `server/`.

## Architecture (Clean Architecture + MVVM)

- `src/domain` — entities, rules, use cases, repository interfaces. No React, no HTTP, no Expo imports.
- `src/data` — repository implementations, HTTP client, local storage. Implements domain interfaces.
- `src/presentation` — ViewModels (hooks), TanStack Query options, Zustand stores.
- `src/app`, `src/components`, `src/ui` — screens and visual pieces. They render state; they never call repositories.
- `src/composition/container.ts` is the ONLY place that wires concrete implementations to use cases.
- Dependencies point inward: views → presentation → domain ← data.

## Structure rules

- Screens in `src/app/` are routes. They COMPOSE: read the ViewModel, handle navigation, and place the pieces.
  Expo Router turns every file in `src/app/` into a route, so non-route pieces never live there.
- A piece with its own responsibility (a card, a bar, a section of a form) goes in its own file under
  `src/components/<screen>/` (for example `components/home/FeedPane.tsx`). Pieces shared by several screens
  stay in `src/components/`.
- One reason to change per file (Clean Architecture, ch. 7 SRP; ch. 13 CCP). As a guide, a file over
  ~300 lines (styles included) is split by responsibility.
- New features start in their own files: a component, a ViewModel hook, and the screen only wires them.
- Each component keeps its own `StyleSheet` at the bottom of its file.

## Comment rules

- Comments explain WHY the code is the way it is TODAY, with the class, book or rule it follows.
- History ("before", "we used to", measurements of old versions) goes in commit messages and
  `docs/PROGRESS.md`, never in code.

## Code rules

- TypeScript strict. No `any`. Validate every JSON response before turning it into an entity.
- Expected failures are values: return `Result<T, E>` (`ok` / `err`), never throw them.
- Errors have names (`GigError`, `AuthError` kinds). Screens decide by `kind`, never by HTTP status.
- Styling: `StyleSheet.create` only. Inline styles only for values that come from data (a category color).
- Colors, fonts, spacing, radius from `src/ui/theme.ts`. No hex values in components.
- ViewModels never navigate. They return `true`/`false`; the screen decides where to go.
- Money is always integer cents. Never floats for money.

## Security rules

- No secrets, keys or tokens in source code or in `app.json`. Server secrets live in `server/.env` (never committed).
- Tokens live ONLY in SecureStore (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`). Never in AsyncStorage, SQLite or logs.
- Never log tokens, passwords, emails or request bodies with personal data. `__DEV__` logs must be removable.
- Local data that leaves memory is encrypted (tweetnacl secretbox, key in SecureStore). If encryption is not
  available, do not persist. Never write plaintext "for now".
- The server decides permissions (`allowedActions`). The app only draws what the server allows.
- Show another user's display name, never their email.

## Data and networking rules

- Server data goes through TanStack Query. Query keys come from `gigKeys`; never write keys by hand.
- Mutations are not optimistic when the server can reject them (accept, complete).
- Writes that could be retried carry an `Idempotency-Key` that lives as long as the user's intention.
- Distinguish `offline` (no network) from `unavailable` (network, but server down). Different messages.
- Every screen with server data handles: loading, success, empty, error, offline (and not_found where it applies).
  If cached data exists, show it and add a notice; never replace data with an error screen.

## UI and UX rules

- All user-facing text is in English.
- Touch targets at least 48 dp (`hitSlop` for small icons). Pressed and disabled states are visible.
- Respect safe-area insets on all sides; test portrait AND landscape.
- Confirm only destructive or irreversible actions. Use haptics to confirm results.
- Every interactive element has an accessibility role and label; status is never shown by color alone.

## Dependencies

- No new library without a `[DEPENDENCY RFC]` in `docs/rfc/` first (template: `docs/rfc/TEMPLATE.md`).
- Prefer what Expo already ships. Install with `npx expo install` so versions match the SDK.
- TanStack packages must share the exact same version.

## Workflow

- Small steps. Each step is tested (PowerShell for the server, the device for the app) before its commit.
- Run `npx tsc --noEmit` before every commit.
- Commit messages: `type(scope): summary` + a bullet body explaining the why.
