import { createHash, randomUUID } from "node:crypto";
import { ratingService } from "../ratings/ratingService";
import type { Avatar } from "../users/avatar";
import {
    isCancelReason,
    isReleaseReason,
    type CancelReason,
    type ReleaseReason,
} from "./backOutReasons";
import { isGigCategory } from "./categories";
import {
    gigRepository,
    type FeedCursor,
    type Gig,
    type GigStatus,
    type MyGigsRole,
    type StatusTotals,
} from "./gigRepository";
import {
    allowedActions,
    canView,
    contactFor,
    isParticipant,
    type GigAction,
    type GigContact,
} from "./gigRules";

export type FieldIssue = { field: string; message: string };

const LIMITS = {
  titleMin: 5,
  titleMax: 80,
  descriptionMax: 500,
  priceMinCents: 100,
  priceMaxCents: 10000,
  pageSizeDefault: 20,
  pageSizeMax: 50,
} as const;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type GigView = {
  id: string;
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
  owner: { id: string; displayName: string; avatar: Avatar | null };
  isMine: boolean;
  worker: { id: string; displayName: string; avatar: Avatar | null } | null;
  contact: GigContact | null;
  myRating: number | null;
  lastRelease: {
    displayName: string;
    reason: ReleaseReason;
    releasedAt: string;
  } | null;
  allowedActions: GigAction[];
};

export type GigSummary = {
  posted: {
    open: number;
    accepted: number;
    completed: number;
    cancelled: number;
  };
  working: { accepted: number; completed: number };
  earnedCents: number;
  paidCents: number;
};

export type CreateGigResult =
  | { ok: true; gig: GigView; replayed: boolean }
  | { ok: false; code: "INVALID_INPUT"; issues: FieldIssue[] }
  | { ok: false; code: "INVALID_IDEMPOTENCY_KEY" }
  | { ok: false; code: "IDEMPOTENCY_KEY_REUSED" };

export type ListGigsResult =
  | { ok: true; gigs: GigView[]; nextPageToken: string | null }
  | { ok: false; code: "INVALID_INPUT"; issues: FieldIssue[] }
  | { ok: false; code: "INVALID_PAGE_TOKEN" };

export type GetGigResult =
  | { ok: true; gig: GigView }
  | { ok: false; code: "NOT_FOUND" };

export type GigActionResult =
  | { ok: true; gig: GigView }
  | { ok: false; code: "INVALID_INPUT"; issues: FieldIssue[] }
  | {
      ok: false;
      code:
        | "NOT_FOUND"
        | "OWN_GIG"
        | "NOT_OWNER"
        | "NOT_WORKER"
        | "ALREADY_ACCEPTED"
        | "ALREADY_RELEASED"
        | "NOT_IN_PROGRESS";
    };

type ValidGigInput = {
  title: string;
  description: string;
  category: string;
  priceCents: number;
};

const RELEASE_REASON_MESSAGE = "Choose why you're releasing this gig.";
const CANCEL_REASON_MESSAGE = "Choose why you're cancelling this gig.";

function readReason<T extends string>(
  body: unknown,
  isReason: (value: unknown) => value is T,
): T | null | "invalid" {
  if (typeof body !== "object" || body === null) return null;
  const reason = (body as Record<string, unknown>).reason;
  if (reason === undefined || reason === null) return null;
  return isReason(reason) ? reason : "invalid";
}

function invalidReason(message: string): GigActionResult {
  return {
    ok: false,
    code: "INVALID_INPUT",
    issues: [{ field: "reason", message }],
  };
}

function isMyGigsRole(value: unknown): value is MyGigsRole {
  return value === "posted" || value === "working";
}

function ratingOf(viewerId: string, gig: Gig): number | null {
  const closed = gig.status === "completed" || gig.status === "cancelled";
  return closed && isParticipant(viewerId, gig)
    ? ratingService.myStars(gig.id, viewerId)
    : null;
}

function releasedBy(viewerId: string, gig: Gig): boolean {
  return (
    gig.status === "open" &&
    gig.ownerId !== viewerId &&
    gigRepository.hasReleased(gig.id, viewerId)
  );
}

function lastReleaseFor(viewerId: string, gig: Gig): GigView["lastRelease"] {
  if (gig.status !== "open" || gig.ownerId !== viewerId) return null;
  const release = gigRepository.lastRelease(gig.id);
  return release
    ? {
        displayName: release.workerName,
        reason: release.reason,
        releasedAt: release.releasedAt,
      }
    : null;
}

function toView(viewerId: string, gig: Gig): GigView {
  const myRating = ratingOf(viewerId, gig);

  return {
    id: gig.id,
    title: gig.title,
    description: gig.description,
    category: gig.category,
    priceCents: gig.priceCents,
    status: gig.status,
    version: gig.version,
    createdAt: gig.createdAt,
    updatedAt: gig.updatedAt,
    acceptedAt: gig.acceptedAt,
    completedAt: gig.completedAt,
    cancelledAt: gig.cancelledAt,
    cancelReason: isParticipant(viewerId, gig) ? gig.cancelReason : null,
    owner: {
      id: gig.ownerId,
      displayName: gig.ownerName,
      avatar: gig.ownerAvatar,
    },
    isMine: gig.ownerId === viewerId,
    worker:
      isParticipant(viewerId, gig) && gig.workerId && gig.workerName
        ? {
            id: gig.workerId,
            displayName: gig.workerName,
            avatar: gig.workerAvatar,
          }
        : null,
    contact: contactFor(viewerId, gig),
    myRating,
    lastRelease: lastReleaseFor(viewerId, gig),
    allowedActions: allowedActions(viewerId, gig, {
      hasRated: myRating !== null,
      hasReleased: releasedBy(viewerId, gig),
    }),
  };
}

type Totals = { count: number; totalCents: number };
const NO_TOTALS: Totals = { count: 0, totalCents: 0 };

function byStatus(rows: StatusTotals[]): Record<GigStatus, Totals> {
  const result: Record<GigStatus, Totals> = {
    open: NO_TOTALS,
    accepted: NO_TOTALS,
    completed: NO_TOTALS,
    cancelled: NO_TOTALS,
  };
  for (const row of rows) {
    result[row.status] = { count: row.count, totalCents: row.totalCents };
  }
  return result;
}

function validateGigInput(
  input: Record<string, unknown>,
): { value: ValidGigInput } | { issues: FieldIssue[] } {
  const issues: FieldIssue[] = [];

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (!title) {
    issues.push({ field: "title", message: "Title is required." });
  } else if (title.length < LIMITS.titleMin) {
    issues.push({
      field: "title",
      message: `Title must be at least ${LIMITS.titleMin} characters.`,
    });
  } else if (title.length > LIMITS.titleMax) {
    issues.push({
      field: "title",
      message: `Title must be at most ${LIMITS.titleMax} characters.`,
    });
  }

  let description = "";
  if (input.description !== undefined && input.description !== null) {
    if (typeof input.description !== "string") {
      issues.push({
        field: "description",
        message: "Description must be text.",
      });
    } else {
      description = input.description.trim();
      if (description.length > LIMITS.descriptionMax) {
        issues.push({
          field: "description",
          message: `Description must be at most ${LIMITS.descriptionMax} characters.`,
        });
      }
    }
  }

  if (input.category === undefined || input.category === "") {
    issues.push({ field: "category", message: "Category is required." });
  } else if (!isGigCategory(input.category)) {
    issues.push({
      field: "category",
      message: "Choose one of the available categories.",
    });
  }

  const price = input.priceCents;
  if (price === undefined || price === null) {
    issues.push({ field: "priceCents", message: "Price is required." });
  } else if (typeof price !== "number" || !Number.isInteger(price)) {
    issues.push({
      field: "priceCents",
      message: "Price must be a whole number of cents.",
    });
  } else if (price < LIMITS.priceMinCents || price > LIMITS.priceMaxCents) {
    issues.push({
      field: "priceCents",
      message: "Price must be between $1 and $100.",
    });
  }

  if (issues.length > 0) return { issues };
  return {
    value: {
      title,
      description,
      category: input.category as string,
      priceCents: price as number,
    },
  };
}

function parsePageSize(raw: unknown, issues: FieldIssue[]): number {
  if (raw === undefined) return LIMITS.pageSizeDefault;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1) {
    issues.push({
      field: "pageSize",
      message: "Page size must be a positive whole number.",
    });
    return LIMITS.pageSizeDefault;
  }
  return Math.min(n, LIMITS.pageSizeMax);
}

function fingerprintOf(input: ValidGigInput): string {
  return createHash("sha256")
    .update(
      JSON.stringify([
        input.title,
        input.description,
        input.category,
        input.priceCents,
      ]),
    )
    .digest("hex");
}

function replayIfKnown(
  ownerId: string,
  idempotencyKey: string,
  fingerprint: string,
): CreateGigResult | undefined {
  const previous = gigRepository.findByIdempotencyKey(ownerId, idempotencyKey);
  if (!previous) return undefined;
  if (previous.requestFingerprint !== fingerprint) {
    return { ok: false, code: "IDEMPOTENCY_KEY_REUSED" };
  }
  const gig = gigRepository.findById(previous.gigId);
  if (!gig)
    throw new Error(
      `Gig ${previous.gigId} is missing for a known idempotency key`,
    );
  return { ok: true, gig: toView(ownerId, gig), replayed: true };
}

function encodePageToken(cursor: FeedCursor, scope: string | null): string {
  return Buffer.from(
    JSON.stringify({ c: cursor.createdAt, i: cursor.id, k: scope }),
  ).toString("base64url");
}

function decodePageToken(
  token: unknown,
): { cursor: FeedCursor; scope: string | null } | undefined {
  if (typeof token !== "string" || token.length > 300) return undefined;
  try {
    const raw: unknown = JSON.parse(
      Buffer.from(token, "base64url").toString("utf8"),
    );
    if (typeof raw !== "object" || raw === null) return undefined;
    const { c, i, k } = raw as Record<string, unknown>;
    if (typeof c !== "string" || typeof i !== "string") return undefined;
    if (!(k === null || typeof k === "string")) return undefined;
    return { cursor: { createdAt: c, id: i }, scope: k };
  } catch {
    return undefined;
  }
}

function readCursor(
  pageToken: unknown,
  scope: string | null,
): FeedCursor | undefined | "invalid" {
  if (pageToken === undefined || pageToken === "") return undefined;
  const decoded = decodePageToken(pageToken);
  if (!decoded || decoded.scope !== scope) return "invalid";
  return decoded.cursor;
}

function toPage(
  viewerId: string,
  rows: Gig[],
  pageSize: number,
  scope: string | null,
): ListGigsResult {
  const hasMore = rows.length > pageSize;
  const page = hasMore ? rows.slice(0, pageSize) : rows;
  const last = page.at(-1);

  return {
    ok: true,
    gigs: page.map((gig) => toView(viewerId, gig)),
    nextPageToken:
      hasMore && last
        ? encodePageToken({ createdAt: last.createdAt, id: last.id }, scope)
        : null,
  };
}

export const gigService = {
  create(
    ownerId: string,
    idempotencyKey: string | undefined,
    input: Record<string, unknown>,
  ): CreateGigResult {
    if (!idempotencyKey || !UUID_PATTERN.test(idempotencyKey)) {
      return { ok: false, code: "INVALID_IDEMPOTENCY_KEY" };
    }

    const checked = validateGigInput(input);
    if ("issues" in checked)
      return { ok: false, code: "INVALID_INPUT", issues: checked.issues };

    const fingerprint = fingerprintOf(checked.value);

    const replay = replayIfKnown(ownerId, idempotencyKey, fingerprint);
    if (replay) return replay;

    const id = randomUUID();
    const outcome = gigRepository.create({
      id,
      ownerId,
      ...checked.value,
      idempotencyKey,
      requestFingerprint: fingerprint,
      createdAt: new Date().toISOString(),
    });

    if (outcome === "duplicate_key") {
      const winner = replayIfKnown(ownerId, idempotencyKey, fingerprint);
      if (!winner)
        throw new Error("Duplicate idempotency key without a stored gig");
      return winner;
    }

    const gig = gigRepository.findById(id);
    if (!gig) throw new Error(`Gig ${id} is missing right after insert`);
    return { ok: true, gig: toView(ownerId, gig), replayed: false };
  },

  listFeed(
    viewerId: string,
    query: { category?: unknown; pageSize?: unknown; pageToken?: unknown },
  ): ListGigsResult {
    const issues: FieldIssue[] = [];

    let category: string | undefined;
    if (query.category !== undefined && query.category !== "") {
      if (isGigCategory(query.category)) category = query.category;
      else issues.push({ field: "category", message: "Unknown category." });
    }

    const pageSize = parsePageSize(query.pageSize, issues);

    if (issues.length > 0) return { ok: false, code: "INVALID_INPUT", issues };

    const scope = category ?? null;
    const after = readCursor(query.pageToken, scope);
    if (after === "invalid") return { ok: false, code: "INVALID_PAGE_TOKEN" };

    const rows = gigRepository.listOpen({
      viewerId,
      category,
      after,
      limit: pageSize + 1,
    });
    return toPage(viewerId, rows, pageSize, scope);
  },

  listMine(
    viewerId: string,
    query: { role?: unknown; pageSize?: unknown; pageToken?: unknown },
  ): ListGigsResult {
    const issues: FieldIssue[] = [];

    const role = isMyGigsRole(query.role) ? query.role : undefined;
    if (!role) {
      issues.push({
        field: "role",
        message: "Role must be 'posted' or 'working'.",
      });
    }

    const pageSize = parsePageSize(query.pageSize, issues);

    if (!role || issues.length > 0) {
      return { ok: false, code: "INVALID_INPUT", issues };
    }

    const scope = `mine:${role}`;
    const after = readCursor(query.pageToken, scope);
    if (after === "invalid") return { ok: false, code: "INVALID_PAGE_TOKEN" };

    const rows = gigRepository.listByParticipant({
      role,
      userId: viewerId,
      after,
      limit: pageSize + 1,
    });
    return toPage(viewerId, rows, pageSize, scope);
  },

  summary(viewerId: string): GigSummary {
    const posted = byStatus(gigRepository.totalsByStatus("posted", viewerId));
    const working = byStatus(gigRepository.totalsByStatus("working", viewerId));

    return {
      posted: {
        open: posted.open.count,
        accepted: posted.accepted.count,
        completed: posted.completed.count,
        cancelled: posted.cancelled.count,
      },
      working: {
        accepted: working.accepted.count,
        completed: working.completed.count,
      },
      earnedCents: working.completed.totalCents,
      paidCents: posted.completed.totalCents,
    };
  },

  getById(viewerId: string, id: string): GetGigResult {
    if (!UUID_PATTERN.test(id)) return { ok: false, code: "NOT_FOUND" };
    const gig = gigRepository.findById(id);
    if (!gig || !canView(viewerId, gig))
      return { ok: false, code: "NOT_FOUND" };
    return { ok: true, gig: toView(viewerId, gig) };
  },

  accept(viewerId: string, id: string): GigActionResult {
    if (!UUID_PATTERN.test(id)) return { ok: false, code: "NOT_FOUND" };

    const won = gigRepository.acceptIfOpen(
      id,
      viewerId,
      new Date().toISOString(),
    );

    const gig = gigRepository.findById(id);
    if (!gig) return { ok: false, code: "NOT_FOUND" };
    if (won) return { ok: true, gig: toView(viewerId, gig) };

    if (gig.ownerId === viewerId) return { ok: false, code: "OWN_GIG" };
    if (gig.status === "accepted" && gig.workerId === viewerId) {
      return { ok: true, gig: toView(viewerId, gig) };
    }
    if (releasedBy(viewerId, gig)) {
      return { ok: false, code: "ALREADY_RELEASED" };
    }
    return { ok: false, code: "NOT_FOUND" };
  },

  cancel(viewerId: string, id: string, body: unknown = {}): GigActionResult {
    if (!UUID_PATTERN.test(id)) return { ok: false, code: "NOT_FOUND" };

    const reason = readReason(body, isCancelReason);
    if (reason === "invalid") return invalidReason(CANCEL_REASON_MESSAGE);

    const won = gigRepository.cancelIfActive(
      id,
      viewerId,
      reason,
      new Date().toISOString(),
    );

    const gig = gigRepository.findById(id);
    if (!gig) return { ok: false, code: "NOT_FOUND" };
    if (won) return { ok: true, gig: toView(viewerId, gig) };

    if (!canView(viewerId, gig)) return { ok: false, code: "NOT_FOUND" };
    if (gig.ownerId !== viewerId) return { ok: false, code: "NOT_OWNER" };
    switch (gig.status) {
      case "cancelled":
        return { ok: true, gig: toView(viewerId, gig) };
      case "accepted":
        return { ok: false, code: "ALREADY_ACCEPTED" };
      default:
        return { ok: false, code: "NOT_IN_PROGRESS" };
    }
  },

  release(viewerId: string, id: string, body: unknown): GigActionResult {
    if (!UUID_PATTERN.test(id)) return { ok: false, code: "NOT_FOUND" };

    const reason = readReason(body, isReleaseReason);
    if (reason === "invalid" || reason === null) {
      return invalidReason(RELEASE_REASON_MESSAGE);
    }

    const won = gigRepository.releaseIfAccepted(
      id,
      viewerId,
      reason,
      new Date().toISOString(),
    );

    const gig = gigRepository.findById(id);
    if (!gig || !canView(viewerId, gig)) {
      return { ok: false, code: "NOT_FOUND" };
    }
    if (won || gigRepository.hasReleased(id, viewerId)) {
      return { ok: true, gig: toView(viewerId, gig) };
    }
    if (gig.workerId !== viewerId) return { ok: false, code: "NOT_WORKER" };
    return { ok: false, code: "NOT_IN_PROGRESS" };
  },

  complete(viewerId: string, id: string): GigActionResult {
    if (!UUID_PATTERN.test(id)) return { ok: false, code: "NOT_FOUND" };

    const won = gigRepository.completeIfAccepted(
      id,
      viewerId,
      new Date().toISOString(),
    );

    const gig = gigRepository.findById(id);
    if (!gig) return { ok: false, code: "NOT_FOUND" };
    if (won) return { ok: true, gig: toView(viewerId, gig) };

    if (!canView(viewerId, gig)) return { ok: false, code: "NOT_FOUND" };
    if (gig.ownerId !== viewerId) return { ok: false, code: "NOT_OWNER" };
    if (gig.status === "completed") {
      return { ok: true, gig: toView(viewerId, gig) };
    }
    return { ok: false, code: "NOT_IN_PROGRESS" };
  },
};
