# [DEPENDENCY RFC] @react-native-vector-icons/ionicons

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** ^14.0.0 (exact build pinned in package-lock.json)
- **License:** MIT (package and the Ionicons icon set)

## Problem

The UI needs consistent, recognizable icons (tabs, categories, states, actions) that scale with
the text and adapt to color, without shipping dozens of image files.

## Options considered

| Option                          | Pros                                      | Cons                                                    |
| ------------------------------- | ----------------------------------------- | ------------------------------------------------------- |
| PNG / SVG files of our own      | Full control                              | Many files, inconsistent style, slow to change          |
| @expo/vector-icons              | Comes with Expo                           | Bundles many icon sets we do not use                    |
| @react-native-vector-icons/ionicons | Only the one icon set we use; typed names | Icon font loaded at startup                       |

## Decision

The scoped Ionicons package: one icon set, consistent outline style, typed icon names
(a wrong name is a TypeScript error).

## Security and privacy

- Font file and JavaScript; no network, no data.

## Cost

- One icon font in the bundle. Works in Expo Go: yes.
- Maintained by the react-native-vector-icons project; very widely used.

## Risks and mitigations

| Risk                          | Mitigation                                                    |
| ----------------------------- | ------------------------------------------------------------- |
| An icon name is removed later | Typed names: the build fails before users see a blank icon    |

## How to remove it

Used across `src/app` and `src/components` (`git grep -l ionicons`). Replace with
@expo/vector-icons (same Ionicons names) or with our own SVGs.
