import { db } from "../db";

export type EmailCodeRecord = {
  userId: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  lastSentAt: string;
};

type EmailCodeRow = {
  user_id: string;
  code_hash: string;
  expires_at: string;
  attempts: number;
  last_sent_at: string;
};

export type CodeTable = "email_verification_codes" | "password_reset_codes";

function createCodeRepository(table: CodeTable) {
  return {
    save(record: {
      userId: string;
      codeHash: string;
      expiresAt: string;
      sentAt: string;
    }): void {
      db.prepare(
        `INSERT INTO ${table} (user_id, code_hash, expires_at, attempts, last_sent_at)
         VALUES (?, ?, ?, 0, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           code_hash = excluded.code_hash,
           expires_at = excluded.expires_at,
           attempts = 0,
           last_sent_at = excluded.last_sent_at`,
      ).run(record.userId, record.codeHash, record.expiresAt, record.sentAt);
    },

    find(userId: string): EmailCodeRecord | undefined {
      const row = db
        .prepare(`SELECT * FROM ${table} WHERE user_id = ?`)
        .get(userId) as EmailCodeRow | undefined;
      return row
        ? {
            userId: row.user_id,
            codeHash: row.code_hash,
            expiresAt: row.expires_at,
            attempts: row.attempts,
            lastSentAt: row.last_sent_at,
          }
        : undefined;
    },

    recordFailedAttempt(userId: string): number {
      db.prepare(
        `UPDATE ${table} SET attempts = attempts + 1 WHERE user_id = ?`,
      ).run(userId);
      const row = db
        .prepare(`SELECT attempts FROM ${table} WHERE user_id = ?`)
        .get(userId) as { attempts: number } | undefined;
      return row?.attempts ?? Number.POSITIVE_INFINITY;
    },

    consume(userId: string, codeHash: string): boolean {
      const result = db
        .prepare(`DELETE FROM ${table} WHERE user_id = ? AND code_hash = ?`)
        .run(userId, codeHash);
      return Number(result.changes) === 1;
    },

    remove(userId: string): void {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId);
    },
  };
}

export type CodeRepository = ReturnType<typeof createCodeRepository>;

export const emailCodeRepository = createCodeRepository(
  "email_verification_codes",
);

export const passwordResetCodeRepository = createCodeRepository(
  "password_reset_codes",
);
