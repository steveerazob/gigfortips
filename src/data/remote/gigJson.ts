import { isCount, isObject } from "@/data/remote/json";
import { toAvatarChoice, type AvatarChoice } from "@/domain/entities/Avatar";
import type {
    Gig,
    GigAction,
    GigCategory,
    GigContact,
    GigPage,
    GigRelease,
    GigStatus,
    TipGuide,
} from "@/domain/entities/Gig";
import type { GigSummary } from "@/domain/entities/GigSummary";
import { isCancelReason, isReleaseReason } from "@/domain/rules/backOutRules";

export type PageResponseDto = { gigs?: unknown; nextPageToken?: unknown };

export function optionalString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function toStars(value: unknown): number | null {
  return Number.isInteger(value) &&
    (value as number) >= 1 &&
    (value as number) <= 5
    ? (value as number)
    : null;
}

function isInteger(value: unknown): value is number {
  return Number.isInteger(value);
}

function readNumbers<K extends string>(
  data: unknown,
  keys: readonly K[],
  isValid: (value: unknown) => value is number,
): Record<K, number> | null {
  if (!isObject(data)) return null;
  const numbers = {} as Record<K, number>;
  for (const key of keys) {
    const value = data[key];
    if (!isValid(value)) return null;
    numbers[key] = value;
  }
  return numbers;
}

const SAFE_EMAIL = /^[^\s@?&#/:]+@[^\s@?&#/:]+\.[^\s@?&#/:]+$/;

function toContact(data: unknown): GigContact | null {
  if (!isObject(data)) return null;
  if (
    (data.role !== "owner" && data.role !== "worker") ||
    typeof data.displayName !== "string" ||
    typeof data.email !== "string" ||
    !SAFE_EMAIL.test(data.email)
  ) {
    return null;
  }
  return { role: data.role, name: data.displayName, email: data.email };
}

const STATUSES: readonly GigStatus[] = [
  "open",
  "accepted",
  "completed",
  "cancelled",
];

const ACTIONS: readonly GigAction[] = [
  "accept",
  "cancel",
  "complete",
  "release",
  "rate",
];

const REQUIRED_FIELDS = {
  id: "string",
  title: "string",
  description: "string",
  category: "string",
  priceCents: "number",
  version: "number",
  createdAt: "string",
  updatedAt: "string",
  isMine: "boolean",
} as const;

type GigJson = Record<string, unknown> & {
  id: string;
  title: string;
  description: string;
  category: string;
  priceCents: number;
  version: number;
  createdAt: string;
  updatedAt: string;
  isMine: boolean;
  status: GigStatus;
  owner: Record<string, unknown> & { displayName: string };
};

function isGigJson(data: unknown): data is GigJson {
  return (
    isObject(data) &&
    Object.entries(REQUIRED_FIELDS).every(
      ([field, type]) => typeof data[field] === type,
    ) &&
    STATUSES.includes(data.status as GigStatus) &&
    isObject(data.owner) &&
    typeof data.owner.displayName === "string"
  );
}

type Worker = {
  workerId: string | null;
  workerName: string | null;
  workerAvatar: AvatarChoice | null;
};

const NO_WORKER: Worker = {
  workerId: null,
  workerName: null,
  workerAvatar: null,
};

function toWorker(data: unknown): Worker | undefined {
  if (data === null || data === undefined) return NO_WORKER;
  if (!isObject(data) || typeof data.displayName !== "string") return undefined;
  return {
    workerId: optionalString(data.id),
    workerName: data.displayName,
    workerAvatar: toAvatarChoice(data.avatar),
  };
}

function toRelease(data: unknown): GigRelease | null {
  if (
    !isObject(data) ||
    typeof data.displayName !== "string" ||
    typeof data.releasedAt !== "string" ||
    !isReleaseReason(data.reason)
  ) {
    return null;
  }
  return {
    workerName: data.displayName,
    reason: data.reason,
    releasedAt: data.releasedAt,
  };
}

function toAllowedActions(data: unknown): GigAction[] {
  if (!Array.isArray(data)) return [];
  return data.filter((a): a is GigAction => ACTIONS.includes(a as GigAction));
}

export function toGig(data: unknown): Gig | null {
  if (!isGigJson(data)) return null;
  const worker = toWorker(data.worker);
  if (!worker) return null;

  return {
    id: data.id,
    title: data.title,
    description: data.description,
    category: data.category,
    priceCents: data.priceCents,
    status: data.status,
    version: data.version,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    acceptedAt: optionalString(data.acceptedAt),
    completedAt: optionalString(data.completedAt),
    cancelledAt: optionalString(data.cancelledAt),
    cancelReason: isCancelReason(data.cancelReason) ? data.cancelReason : null,
    ownerId: optionalString(data.owner.id),
    ownerName: data.owner.displayName,
    ownerAvatar: toAvatarChoice(data.owner.avatar),
    isMine: data.isMine,
    ...worker,
    contact: toContact(data.contact),
    myRating: toStars(data.myRating),
    lastRelease: toRelease(data.lastRelease),
    allowedActions: toAllowedActions(data.allowedActions),
  };
}

export function toGigPage(data: PageResponseDto | undefined): GigPage | null {
  if (!data || !Array.isArray(data.gigs)) return null;

  const gigs: Gig[] = [];
  for (const item of data.gigs) {
    const gig = toGig(item);
    if (gig) gigs.push(gig);
    else if (__DEV__)
      console.warn("Skipping a gig with an unexpected shape", item);
  }

  const token = data.nextPageToken;
  if (token !== null && typeof token !== "string") return null;
  return { gigs, nextPageToken: token };
}

export function toCategories(data: unknown): GigCategory[] | null {
  if (!Array.isArray(data)) return null;
  const categories: GigCategory[] = [];
  for (const item of data) {
    if (
      isObject(item) &&
      typeof item.id === "string" &&
      typeof item.label === "string"
    ) {
      categories.push({ id: item.id, label: item.label });
    }
  }
  return categories;
}

export function toSummary(data: unknown): GigSummary | null {
  if (!isObject(data)) return null;
  const posted = readNumbers(
    data.posted,
    ["open", "accepted", "completed", "cancelled"],
    isCount,
  );
  const working = readNumbers(data.working, ["accepted", "completed"], isCount);
  const money = readNumbers(data, ["earnedCents", "paidCents"], isCount);
  if (!posted || !working || !money) return null;
  return { posted, working, ...money };
}

const TIP_NUMBERS = [
  "sampleSize",
  "lowCents",
  "typicalCents",
  "highCents",
] as const;

function toTipRow(item: unknown): TipGuide | null {
  if (!isObject(item) || typeof item.category !== "string") return null;
  const row = readNumbers(item, TIP_NUMBERS, isInteger);
  if (!row) return null;
  const { lowCents, typicalCents, highCents } = row;
  if (lowCents <= 0 || lowCents > typicalCents || typicalCents > highCents) {
    return null;
  }
  return { category: item.category, ...row };
}

export function toTipGuide(data: unknown): TipGuide[] | null {
  if (!Array.isArray(data)) return null;
  return data.map(toTipRow).filter((row): row is TipGuide => row !== null);
}
