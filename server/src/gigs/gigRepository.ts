import { db, transaction } from "../db";
import { toAvatar, type Avatar } from "../users/avatar";
import type { CancelReason, ReleaseReason } from "./backOutReasons";

export type GigStatus = "open" | "accepted" | "completed" | "cancelled";

export type MyGigsRole = "posted" | "working";

export type Gig = {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  workerId: string | null;
  workerName: string | null;
  workerEmail: string | null;
  ownerAvatar: Avatar | null;
  workerAvatar: Avatar | null;
  title: string;
  description: string;
  category: string;
  priceCents: number;
  status: GigStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: CancelReason | null;
};

export type GigRelease = {
  workerName: string;
  reason: ReleaseReason;
  releasedAt: string;
};

export type NewGig = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  category: string;
  priceCents: number;
  idempotencyKey: string;
  requestFingerprint: string;
  createdAt: string;
};

export type FeedCursor = { createdAt: string; id: string };

export type StatusTotals = {
  status: GigStatus;
  count: number;
  totalCents: number;
};

type GigRow = {
  id: string;
  owner_id: string;
  owner_name: string;
  owner_email: string;
  worker_id: string | null;
  worker_name: string | null;
  worker_email: string | null;
  owner_avatar_style: string | null;
  owner_avatar_seed: string | null;
  worker_avatar_style: string | null;
  worker_avatar_seed: string | null;
  title: string;
  description: string;
  category: string;
  price_cents: number;
  status: GigStatus;
  version: number;
  created_at: string;
  updated_at: string;
  accepted_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: CancelReason | null;
};

const SELECT_GIG = `
  SELECT g.id, g.owner_id, o.display_name AS owner_name, o.email AS owner_email,
         g.worker_id, w.display_name AS worker_name, w.email AS worker_email,
         op.avatar_style AS owner_avatar_style, op.avatar_seed AS owner_avatar_seed,
         wp.avatar_style AS worker_avatar_style, wp.avatar_seed AS worker_avatar_seed,
         g.title, g.description, g.category, g.price_cents, g.status,
         g.version, g.created_at, g.updated_at,
         g.accepted_at, g.completed_at, g.cancelled_at, g.cancel_reason
  FROM gigs g
  JOIN users o ON o.id = g.owner_id
  LEFT JOIN users w ON w.id = g.worker_id
  LEFT JOIN user_profiles op ON op.user_id = g.owner_id
  LEFT JOIN user_profiles wp ON wp.user_id = g.worker_id
`;

const ROLE_COLUMN: Record<MyGigsRole, string> = {
  posted: "g.owner_id",
  working: "g.worker_id",
};

function toGig(row: GigRow): Gig {
  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    workerId: row.worker_id,
    workerName: row.worker_name,
    workerEmail: row.worker_email,
    ownerAvatar: toAvatar(row.owner_avatar_style, row.owner_avatar_seed),
    workerAvatar: toAvatar(row.worker_avatar_style, row.worker_avatar_seed),
    title: row.title,
    description: row.description,
    category: row.category,
    priceCents: row.price_cents,
    status: row.status,
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    acceptedAt: row.accepted_at,
    completedAt: row.completed_at,
    cancelledAt: row.cancelled_at,
    cancelReason: row.cancel_reason,
  };
}

export const gigRepository = {
  findById(id: string): Gig | undefined {
    const row = db.prepare(`${SELECT_GIG} WHERE g.id = ?`).get(id) as
      | GigRow
      | undefined;
    return row ? toGig(row) : undefined;
  },

  findByIdempotencyKey(
    ownerId: string,
    idempotencyKey: string,
  ): { gigId: string; requestFingerprint: string } | undefined {
    const row = db
      .prepare(
        "SELECT id, request_fingerprint FROM gigs WHERE owner_id = ? AND idempotency_key = ?",
      )
      .get(ownerId, idempotencyKey) as
      | { id: string; request_fingerprint: string }
      | undefined;
    return row
      ? { gigId: row.id, requestFingerprint: row.request_fingerprint }
      : undefined;
  },

  create(gig: NewGig): "created" | "duplicate_key" {
    try {
      db.prepare(
        `INSERT INTO gigs (id, owner_id, title, description, category, price_cents,
                           idempotency_key, request_fingerprint, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        gig.id,
        gig.ownerId,
        gig.title,
        gig.description,
        gig.category,
        gig.priceCents,
        gig.idempotencyKey,
        gig.requestFingerprint,
        gig.createdAt,
        gig.createdAt,
      );
      return "created";
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes(
          "UNIQUE constraint failed: gigs.owner_id, gigs.idempotency_key",
        )
      ) {
        return "duplicate_key";
      }
      throw error;
    }
  },

  listOpen(options: {
    viewerId: string;
    category?: string;
    after?: FeedCursor;
    limit: number;
  }): Gig[] {
    const conditions = [
      "g.status = 'open'",
      "NOT EXISTS (SELECT 1 FROM gig_releases r WHERE r.gig_id = g.id AND r.worker_id = ?)",
    ];
    const params: (string | number)[] = [options.viewerId];

    if (options.category) {
      conditions.push("g.category = ?");
      params.push(options.category);
    }
    if (options.after) {
      conditions.push("(g.created_at, g.id) < (?, ?)");
      params.push(options.after.createdAt, options.after.id);
    }
    params.push(options.limit);

    const rows = db
      .prepare(
        `${SELECT_GIG}
         WHERE ${conditions.join(" AND ")}
         ORDER BY g.created_at DESC, g.id DESC
         LIMIT ?`,
      )
      .all(...params) as GigRow[];

    return rows.map(toGig);
  },

  listByParticipant(options: {
    role: MyGigsRole;
    userId: string;
    after?: FeedCursor;
    limit: number;
  }): Gig[] {
    const conditions = [`${ROLE_COLUMN[options.role]} = ?`];
    const params: (string | number)[] = [options.userId];

    if (options.after) {
      conditions.push("(g.created_at, g.id) < (?, ?)");
      params.push(options.after.createdAt, options.after.id);
    }
    params.push(options.limit);

    const rows = db
      .prepare(
        `${SELECT_GIG}
         WHERE ${conditions.join(" AND ")}
         ORDER BY g.created_at DESC, g.id DESC
         LIMIT ?`,
      )
      .all(...params) as GigRow[];

    return rows.map(toGig);
  },

  totalsByStatus(role: MyGigsRole, userId: string): StatusTotals[] {
    const rows = db
      .prepare(
        `SELECT g.status AS status,
                COUNT(*) AS count,
                SUM(g.price_cents) AS total_cents
         FROM gigs g
         WHERE ${ROLE_COLUMN[role]} = ?
         GROUP BY g.status`,
      )
      .all(userId) as {
      status: GigStatus;
      count: number;
      total_cents: number | null;
    }[];

    return rows.map((row) => ({
      status: row.status,
      count: Number(row.count),
      totalCents: Number(row.total_cents ?? 0),
    }));
  },

  acceptIfOpen(id: string, workerId: string, now: string): boolean {
    const result = db
      .prepare(
        `UPDATE gigs
         SET status = 'accepted', worker_id = ?, version = version + 1,
             updated_at = ?, accepted_at = ?
         WHERE id = ? AND status = 'open' AND owner_id <> ?
           AND NOT EXISTS (
             SELECT 1 FROM gig_releases r
             WHERE r.gig_id = gigs.id AND r.worker_id = ?
           )`,
      )
      .run(workerId, now, now, id, workerId, workerId);
    return Number(result.changes) === 1;
  },

  cancelIfActive(
    id: string,
    ownerId: string,
    reason: CancelReason | null,
    now: string,
  ): boolean {
    const result = db
      .prepare(
        `UPDATE gigs
         SET status = 'cancelled', version = version + 1,
             updated_at = ?, cancelled_at = ?, cancel_reason = ?
         WHERE id = ? AND owner_id = ?
           AND (status = 'open' OR (status = 'accepted' AND ? IS NOT NULL))`,
      )
      .run(now, now, reason, id, ownerId, reason);
    return Number(result.changes) === 1;
  },

  releaseIfAccepted(
    id: string,
    workerId: string,
    reason: ReleaseReason,
    now: string,
  ): boolean {
    return transaction(() => {
      const recorded = db
        .prepare(
          `INSERT INTO gig_releases (gig_id, worker_id, reason, accepted_at, released_at)
           SELECT id, worker_id, ?, accepted_at, ?
           FROM gigs
           WHERE id = ? AND status = 'accepted' AND worker_id = ?`,
        )
        .run(reason, now, id, workerId);
      if (Number(recorded.changes) !== 1) return false;
      db.prepare(
        `UPDATE gigs
         SET status = 'open', worker_id = NULL, accepted_at = NULL,
             version = version + 1, updated_at = ?
         WHERE id = ?`,
      ).run(now, id);
      return true;
    });
  },

  hasReleased(id: string, workerId: string): boolean {
    const row = db
      .prepare("SELECT 1 FROM gig_releases WHERE gig_id = ? AND worker_id = ?")
      .get(id, workerId);
    return row !== undefined;
  },

  lastRelease(id: string): GigRelease | undefined {
    const row = db
      .prepare(
        `SELECT u.display_name AS worker_name, r.reason, r.released_at
         FROM gig_releases r
         JOIN users u ON u.id = r.worker_id
         WHERE r.gig_id = ?
         ORDER BY r.released_at DESC
         LIMIT 1`,
      )
      .get(id) as
      | { worker_name: string; reason: ReleaseReason; released_at: string }
      | undefined;
    return row
      ? {
          workerName: row.worker_name,
          reason: row.reason,
          releasedAt: row.released_at,
        }
      : undefined;
  },

  completeIfAccepted(id: string, ownerId: string, now: string): boolean {
    const result = db
      .prepare(
        `UPDATE gigs
         SET status = 'completed', version = version + 1,
             updated_at = ?, completed_at = ?
         WHERE id = ? AND owner_id = ? AND status = 'accepted'`,
      )
      .run(now, now, id, ownerId);
    return Number(result.changes) === 1;
  },
};
