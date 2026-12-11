# [DEPENDENCY RFC] expo-sqlite

- **Status:** Accepted
- **Date:** 2026-12-05
- **Author:** Armand
- **Version pinned:** ~58.0.18 (managed by the Expo SDK)
- **License:** MIT

## Problem

We need durable local storage for (1) the encrypted query cache now, and (2) an outbox of
pending writes later (C3), with schema migrations as the app evolves.

## Options considered

| Option                   | Pros                                                                              | Cons                                                                       |
| ------------------------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| AsyncStorage             | Simple key-value                                                                  | Strings only (binary must be base64, +33%); no transactions; no migrations |
| expo-sqlite              | Ships with Expo; binary BLOBs; transactions; `PRAGMA user_version` for migrations | SQL to write and maintain                                                  |
| expo-file-system (files) | No schema                                                                         | No atomic multi-row writes; we would rebuild a database by hand            |

## Decision

expo-sqlite. It stores the encrypted bytes as BLOBs, gives us transactions for the outbox,
and `PRAGMA user_version` gives ordered, idempotent migrations.

## Security and privacy

- Local only, no network. The database file itself is not encrypted; every sensitive value we
  write into it is encrypted first (see the tweetnacl RFC). Tokens never go into SQLite.

## Cost

- Native module included in Expo Go. Maintained by Expo with each SDK.

## Risks and mitigations

| Risk                              | Mitigation                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------- |
| Schema changes break old installs | Numbered migrations run in order inside a transaction, tracked by `user_version` |
| Corrupted cache rows              | Rows that fail to decrypt are deleted and refetched from the server              |

## How to remove it

Used in `src/data/local/database.ts` and the stores built on it.
