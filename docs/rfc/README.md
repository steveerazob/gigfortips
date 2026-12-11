# Dependency RFCs

Every library in `package.json` has an RFC here: why it was chosen, what it touches, and how to
remove it. New dependencies start from `TEMPLATE.md` and are added only after the RFC is accepted
(rule in CLAUDE.md).

| RFC  | Package(s)                                     | Layer that uses it            |
| ---- | ---------------------------------------------- | ----------------------------- |
| 0001 | tweetnacl                                      | data/local (cache encryption) |
| 0002 | @tanstack/react-query-persist-client           | composition (cache persistence) |
| 0003 | expo-sqlite                                    | data/local                    |
| 0004 | expo-secure-store                              | data/local                    |
| 0005 | axios                                          | data/remote                   |
| 0006 | @tanstack/react-query                          | presentation                  |
| 0007 | zustand                                        | presentation                  |
| 0008 | @react-native-community/netinfo                | presentation, data/remote     |
| 0009 | expo-crypto                                    | data/local                    |
| 0010 | expo-haptics                                   | presentation                  |
| 0011 | @react-native-vector-icons/ionicons            | UI                            |
| 0012 | expo-font, @expo-google-fonts/*                | UI                            |
| 0013 | expo-linear-gradient                           | UI                            |
| 0014 | react-native-svg                               | UI                            |
| 0015 | expo-local-authentication                      | data/device (C4.1, C4.2)      |
| 0016 | expo-camera                                    | presentation (C4.3 scanner)   |
| 0017 | react-native-qrcode-svg                        | presentation (C4.3 share)     |
| 0018 | Expo SDK 58 baseline (template packages)       | whole app                     |

## Rules that apply to all of them

- Install Expo packages with `npx expo install` so the version matches the SDK.
- `package-lock.json` is committed: `npm ci` reproduces the exact builds.
- Run `npm audit` before a release; never `npm audit fix --force` (see `docs/security-audit.md`).
