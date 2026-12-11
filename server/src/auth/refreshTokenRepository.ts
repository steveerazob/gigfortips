import { db } from "../db";

export type RefreshTokenRecord = {
  id: string;
  userId: string;
  familyId: string;
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
};

type RefreshTokenRow = {
  id: string;
  user_id: string;
  family_id: string;
  expires_at: string;
  used_at: string | null;
  revoked_at: string | null;
};

function toRecord(row: RefreshTokenRow): RefreshTokenRecord {
  return {
    id: row.id,
    userId: row.user_id,
    familyId: row.family_id,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
    revokedAt: row.revoked_at,
  };
}

export const refreshTokenRepository = {
  insert(token: {
    id: string;
    userId: string;
    familyId: string;
    tokenHash: string;
    createdAt: string;
    expiresAt: string;
  }): void {
    db.prepare(
      `INSERT INTO refresh_tokens (id, user_id, family_id, token_hash, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      token.id,
      token.userId,
      token.familyId,
      token.tokenHash,
      token.createdAt,
      token.expiresAt,
    );
  },

  findByHash(tokenHash: string): RefreshTokenRecord | undefined {
    const row = db
      .prepare(
        `SELECT id, user_id, family_id, expires_at, used_at, revoked_at
         FROM refresh_tokens WHERE token_hash = ?`,
      )
      .get(tokenHash) as RefreshTokenRow | undefined;
    return row ? toRecord(row) : undefined;
  },

  markUsed(id: string, now: string): boolean {
    const result = db
      .prepare(
        `UPDATE refresh_tokens SET used_at = ?
         WHERE id = ? AND used_at IS NULL AND revoked_at IS NULL`,
      )
      .run(now, id);
    return Number(result.changes) === 1;
  },

  revokeFamily(familyId: string, now: string): void {
    db.prepare(
      `UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, ?)
       WHERE family_id = ?`,
    ).run(now, familyId);
  },

  revokeAllForUser(userId: string, now: string): void {
    db.prepare(
      `UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, ?)
       WHERE user_id = ?`,
    ).run(now, userId);
  },
};
