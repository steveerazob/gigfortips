# [DEPENDENCY RFC] expo-font + @expo-google-fonts (Manrope, Playfair Display)

- **Status:** Accepted
- **Date:** 2026-12-06
- **Author:** Armand
- **Version pinned:** expo-font ~58.0.12; @expo-google-fonts/manrope ^0.4.3; @expo-google-fonts/playfair-display ^0.4.2
- **License:** expo-font and the font packages: MIT. The fonts themselves: SIL Open Font License 1.1

## Problem

The brand needs a readable body font and a display font for titles. System fonts differ between
Android and iOS, so the app would look different on each.

## Options considered

| Option                            | Pros                                         | Cons                                                   |
| --------------------------------- | -------------------------------------------- | ------------------------------------------------------ |
| System fonts only                 | Nothing to load                              | No brand identity; looks different per platform        |
| Font files in `assets/` + expo-font | Full control                               | We manage files and licenses by hand                   |
| @expo-google-fonts + expo-font    | One import per weight; license is clear (OFL) | A few hundred KB of fonts in the bundle               |

## Decision

expo-font with the Google Fonts packages: Manrope for text, Playfair Display only for a few
titles. Fonts load before the splash screen hides; if loading fails, the app falls back to system
fonts instead of getting stuck.

## Security and privacy

- Font files are bundled with the app. No network requests at runtime, no data.

## Cost

- Six font weights in the bundle. Works in Expo Go: yes.
- expo-font maintained by Expo; the font packages are maintained by the Expo community.

## Risks and mitigations

| Risk                   | Mitigation                                                    |
| ---------------------- | ------------------------------------------------------------- |
| Font fails to load     | `fontError` ends the wait; system fonts are used              |
| Too many weights       | Only the six weights in `_layout.tsx` are imported            |

## How to remove it

Loaded in `src/app/_layout.tsx`; names mapped in `src/ui/theme.ts` (`fonts`). Remove the imports
and point `fonts` at system fonts.
