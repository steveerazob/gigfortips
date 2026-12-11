import * as SQLite from "expo-sqlite";

const DB_NAME = "gigfortips-local.db";

const MIGRATIONS: readonly { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE IF NOT EXISTS encrypted_cache (
        name TEXT PRIMARY KEY NOT NULL,
        nonce BLOB NOT NULL,
        ciphertext BLOB NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 2,
    sql: `
      CREATE TABLE IF NOT EXISTS outbox (
        op_id TEXT PRIMARY KEY NOT NULL,
        kind TEXT NOT NULL,
        nonce BLOB NOT NULL,
        payload BLOB NOT NULL,
        status TEXT NOT NULL DEFAULT 'waiting'
          CHECK (status IN ('waiting', 'failed')),
        attempts INTEGER NOT NULL DEFAULT 0,
        last_error TEXT,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS outbox_by_age
        ON outbox (kind, created_at);
    `,
  },
];

let db: SQLite.SQLiteDatabase | null = null;

function migrate(database: SQLite.SQLiteDatabase): void {
  database.execSync("PRAGMA journal_mode = WAL");
  const row = database.getFirstSync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  let version = row?.user_version ?? 0;

  for (const migration of MIGRATIONS) {
    if (migration.version <= version) continue;

    database.withTransactionSync(() => {
      database.execSync(migration.sql);
      database.execSync(`PRAGMA user_version = ${migration.version}`);
    });

    version = migration.version;
  }
}

export function getLocalDb(): SQLite.SQLiteDatabase {
  if (!db) {
    const opened = SQLite.openDatabaseSync(DB_NAME);
    migrate(opened);
    db = opened;
  }
  return db;
}
