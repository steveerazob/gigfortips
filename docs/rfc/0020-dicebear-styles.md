# [DEPENDENCY RFC] @dicebear/styles

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** 11.2.0
- **License:** The package is MIT. The style we use, **Jonna Kids**, is **CC0 1.0** (public domain
  dedication): no attribution required.

## Problem

`@dicebear/core` (RFC 0019) only knows HOW to draw; the look of an avatar comes from a style
definition (a JSON file). We need one style that fits the app and that we are allowed to ship
without credits in the UI.

## Options considered

| Option                                        | Pros                                       | Cons                                                                  |
| --------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Write our own style definition                | Unique look                                | Illustration work we cannot do in time                                |
| A CC BY 4.0 style (Adventurer, Big Smile...)  | Popular looks                              | Requires visible attribution to the artist                            |
| **Jonna Kids from @dicebear/styles** (CC0)    | No attribution needed; chosen by the team  | Listed by DiceBear under "For kids": may read young next to a clean UI |

## Decision

`@dicebear/styles`, importing only `@dicebear/styles/jonna-kids.json`. The package maps that path to
`dist/jonna-kids.min.json` through its `exports` field, which Metro resolves; Metro bundles only the
files we import, not all styles. The style needs version 11.1 or later (pinned: 11.2.0).

## Security and privacy

- Data only (JSON), no code, no network access.
- The file is bundled with the app, so it is trusted input for `@dicebear/core`.

## Cost

- Only one style JSON is bundled.
- Maintenance: same maintainers and release line as `@dicebear/core`.
- Works in Expo Go: yes.

## Risks and mitigations

| Risk                                          | Mitigation                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| We want a different look later                | Change `AVATAR_STYLE` (app) and the allow-list (server); seeds keep working with the new style |
| A style is renamed or removed in a new major  | Version pinned; server reads an unknown style as "no avatar" (initials)                     |
| License misunderstanding                      | Only CC0 styles are allowed in the list; recorded here                                      |

## How to remove it

Imported only in `src/ui/avatarArt.ts`. Without it, `avatarSvg` returns `null` and every avatar falls
back to initials.
