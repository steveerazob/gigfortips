import { db } from "../db";

export type User = {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
};

export type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  created_at: string;
  email_verified_at: string | null;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at,
  };
}

export const userRepository = {
  findById(id: string): User | undefined {
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
      | UserRow
      | undefined;
    return row ? toUser(row) : undefined;
  },

  findAccountById(
    id: string,
  ): { user: User; emailVerified: boolean } | undefined {
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
      | UserRow
      | undefined;
    return row
      ? { user: toUser(row), emailVerified: row.email_verified_at !== null }
      : undefined;
  },

  findCredentialsByEmail(
    email: string,
  ): { user: User; passwordHash: string; emailVerified: boolean } | undefined {
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as
      | UserRow
      | undefined;
    return row
      ? {
          user: toUser(row),
          passwordHash: row.password_hash,
          emailVerified: row.email_verified_at !== null,
        }
      : undefined;
  },

  emailExists(email: string): boolean {
    return (
      db.prepare("SELECT 1 FROM users WHERE email = ?").get(email) !== undefined
    );
  },

  create(user: User, passwordHash: string): "created" | "email_taken" {
    try {
      db.prepare(
        "INSERT INTO users (id, email, password_hash, display_name, created_at) VALUES (?, ?, ?, ?, ?)",
      ).run(
        user.id,
        user.email,
        passwordHash,
        user.displayName,
        user.createdAt,
      );
      return "created";
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("UNIQUE constraint failed: users.email")
      ) {
        return "email_taken";
      }
      throw error;
    }
  },

  replaceUnverified(
    id: string,
    passwordHash: string,
    displayName: string,
  ): boolean {
    const result = db
      .prepare(
        "UPDATE users SET password_hash = ?, display_name = ? WHERE id = ? AND email_verified_at IS NULL",
      )
      .run(passwordHash, displayName, id);
    return result.changes === 1;
  },

  updateDisplayName(id: string, displayName: string): boolean {
    const result = db
      .prepare("UPDATE users SET display_name = ? WHERE id = ?")
      .run(displayName, id);
    return Number(result.changes) === 1;
  },

  updatePassword(id: string, passwordHash: string): boolean {
    const result = db
      .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
      .run(passwordHash, id);
    return Number(result.changes) === 1;
  },

  markVerified(id: string, at: string): boolean {
    const result = db
      .prepare(
        "UPDATE users SET email_verified_at = ? WHERE id = ? AND email_verified_at IS NULL",
      )
      .run(at, id);
    return result.changes === 1;
  },
};
