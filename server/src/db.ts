import { DatabaseSync } from "node:sqlite";
import { config } from "./config";
import {
    CANCEL_REASONS,
    RELEASE_REASONS,
    sqlList,
} from "./gigs/backOutReasons";

export const db = new DatabaseSync(config.dbPath);

db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    created_at TEXT NOT NULL
    );
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS gigs (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL REFERENCES users(id),
    worker_id TEXT REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents BETWEEN 100 AND 10000),
    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'accepted', 'completed', 'cancelled')),
    version INTEGER NOT NULL DEFAULT 1,
    idempotency_key TEXT NOT NULL,
    request_fingerprint TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    UNIQUE (owner_id, idempotency_key),

    CHECK (worker_id IS NULL OR worker_id <> owner_id),

    CHECK (
        (status = 'open' AND worker_id IS NULL)
        OR (status IN ('accepted', 'completed') AND worker_id IS NOT NULL)
        OR status = 'cancelled'
    )
    );

    CREATE INDEX IF NOT EXISTS gigs_feed
        ON gigs (status, created_at DESC, id DESC);
    CREATE INDEX IF NOT EXISTS gigs_feed_by_category
        ON gigs (status, category, created_at DESC, id DESC);
`);

db.exec(`
    CREATE INDEX IF NOT EXISTS gigs_by_owner
        ON gigs (owner_id, created_at DESC, id DESC);
    CREATE INDEX IF NOT EXISTS gigs_by_worker
        ON gigs (worker_id, created_at DESC, id DESC);
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    family_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    revoked_at TEXT
    );

    CREATE INDEX IF NOT EXISTS refresh_tokens_by_family
        ON refresh_tokens (family_id);
`);

export function transaction<T>(work: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function hasColumn(table: string, column: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as {
    name: string;
  }[];
  return columns.some((c) => c.name === column);
}

if (!hasColumn("users", "email_verified_at")) {
  transaction(() => {
    db.exec("ALTER TABLE users ADD COLUMN email_verified_at TEXT");
    db.exec("UPDATE users SET email_verified_at = created_at");
  });
}

db.exec(`
    CREATE TABLE IF NOT EXISTS email_verification_codes (
    user_id TEXT PRIMARY KEY REFERENCES users(id),
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_sent_at TEXT NOT NULL
    );
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS user_profiles (
    user_id TEXT PRIMARY KEY REFERENCES users(id),
    major TEXT,
    year TEXT CHECK (year IS NULL OR year IN
        ('freshman', 'sophomore', 'junior', 'senior', 'graduate', 'staff')),
    good_at TEXT NOT NULL DEFAULT '[]',
    hobbies TEXT NOT NULL DEFAULT '[]',
    fun_fact TEXT,
    about TEXT,
    updated_at TEXT NOT NULL
    );
`);

db.exec("UPDATE user_profiles SET year = NULL WHERE year = 'staff'");

db.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_codes (
    user_id TEXT PRIMARY KEY REFERENCES users(id),
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_sent_at TEXT NOT NULL
    );
`);

db.exec(`
    CREATE INDEX IF NOT EXISTS refresh_tokens_by_user
        ON refresh_tokens (user_id);
`);

if (!hasColumn("user_profiles", "avatar_style")) {
  transaction(() => {
    db.exec("ALTER TABLE user_profiles ADD COLUMN avatar_style TEXT");
    db.exec("ALTER TABLE user_profiles ADD COLUMN avatar_seed TEXT");
  });
}

db.exec(`
    CREATE TABLE IF NOT EXISTS gig_ratings (
    gig_id TEXT NOT NULL REFERENCES gigs(id),
    rater_id TEXT NOT NULL REFERENCES users(id),
    ratee_id TEXT NOT NULL REFERENCES users(id),
    stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (gig_id, rater_id),
    CHECK (rater_id <> ratee_id)
    );
    CREATE INDEX IF NOT EXISTS gig_ratings_by_ratee ON gig_ratings (ratee_id);
`);

if (!hasColumn("gigs", "accepted_at")) {
  transaction(() => {
    db.exec("ALTER TABLE gigs ADD COLUMN accepted_at TEXT");
    db.exec("ALTER TABLE gigs ADD COLUMN completed_at TEXT");
    db.exec("ALTER TABLE gigs ADD COLUMN cancelled_at TEXT");
    db.exec(
      "UPDATE gigs SET accepted_at = updated_at WHERE status = 'accepted'",
    );
    db.exec(
      "UPDATE gigs SET completed_at = updated_at WHERE status = 'completed'",
    );
    db.exec(
      "UPDATE gigs SET cancelled_at = updated_at WHERE status = 'cancelled'",
    );
  });
}

if (!hasColumn("gigs", "cancel_reason")) {
  db.exec(
    `ALTER TABLE gigs ADD COLUMN cancel_reason TEXT
       CHECK (cancel_reason IS NULL OR cancel_reason IN (${sqlList(CANCEL_REASONS)}))`,
  );
}

db.exec(`
    CREATE TABLE IF NOT EXISTS gig_releases (
    gig_id TEXT NOT NULL REFERENCES gigs(id),
    worker_id TEXT NOT NULL REFERENCES users(id),
    reason TEXT NOT NULL CHECK (reason IN (${sqlList(RELEASE_REASONS)})),
    accepted_at TEXT,
    released_at TEXT NOT NULL,
    PRIMARY KEY (gig_id, worker_id)
    );
`);
