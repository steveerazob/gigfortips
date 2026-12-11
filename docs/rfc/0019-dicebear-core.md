# [DEPENDENCY RFC] @dicebear/core

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** 11.2.0
- **License:** MIT (the library). Each avatar style has its own license: see RFC 0020.

## Problem

Profiles have no photos in this version, so every person looks the same: two initials in a circle.
Students asked for a way to show some personality without uploading a picture (photos bring storage,
moderation and privacy work we cannot do before the deadline). We need a drawn avatar that is the
same on every phone, costs nothing to store, and works offline.

## Options considered

| Option                                   | Pros                                                                 | Cons                                                                                         |
| ---------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Keep initials only                       | No dependency                                                        | Every profile looks alike; the feature request is not met                                    |
| Draw our own avatars                     | Full control                                                         | Weeks of illustration work; not realistic before Dec 14                                      |
| DiceBear HTTP API (`api.dicebear.com`)   | No package                                                           | Needs the network (breaks offline), and every avatar tells a third party a seed and our IP   |
| **@dicebear/core** (drawn on the phone)  | Deterministic (same seed = same avatar), offline, no data leaves     | Two new packages; drawing an SVG costs some CPU                                              |

## Decision

`@dicebear/core`, drawing the SVG on the device and rendering it with `react-native-svg` (already in
the app for the QR code). We store only `{ style, seed }`, never an image, so nothing is
uploaded and the avatar works without a connection.

## Security and privacy

- Pure JavaScript, no network access, no native code.
- Nothing about the user leaves the phone: the seed is a random string, not the name or email.
- The server stores only the style (from an allow-list) and the seed (`^[A-Za-z0-9_-]{1,32}$`).
  It never accepts SVG from a client, so no user-supplied markup is stored or shared.
- The SVG is generated locally from a style definition bundled with the app (trusted input).
- No known audit; small, single-purpose library.

## Cost

- Pure JS, no native module. Only the one style file we import is bundled.
- Maintenance: actively released (11.x line), maintained by Florian Körner; widely used.
- Works in Expo Go: yes (pure JS + `react-native-svg`, which Expo Go includes).

## Risks and mitigations

| Risk                                          | Mitigation                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------ |
| Drawing fails on Hermes or a future version   | `try/catch`: the person is shown with their initials, never a red screen (fail closed) |
| Drawing the same avatar many times is slow    | In-memory cache of up to 200 SVGs, keyed by style and seed                           |
| A major version changes the API               | Version pinned; all calls live in one file (`src/ui/avatarArt.ts`)                   |

## How to remove it

Used only in `src/ui/avatarArt.ts`. If dropped, `avatarSvg` returns `null` and `UserAvatar`
already falls back to initials everywhere. The stored seeds stay harmless.
