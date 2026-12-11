import type { AvatarChoice } from "@/domain/entities/Avatar";
import type { Gig, GigCategory } from "@/domain/entities/Gig";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import {
    GIG_LIMITS,
    parsePriceToCents,
    type GigDraft,
} from "@/domain/rules/gigRules";
import type { OutboxStop } from "@/domain/usecases/outbox";
import { formatMoney } from "@/ui/format";

export type DraftField = keyof GigDraft; // "title" | "description" | "category" | "price"
export type FieldErrors = Partial<Record<DraftField, string>>;

export const QUICK_PRICES = [5, 10, 15, 20, 25] as const;
const DEFAULT_PRICE = "15";

export const EMPTY_DRAFT: GigDraft = {
  title: "",
  description: "",
  category: "",
  price: DEFAULT_PRICE,
};

const MIN_DOLLARS = GIG_LIMITS.priceMinCents / 100;
const MAX_DOLLARS = GIG_LIMITS.priceMaxCents / 100;

export const WAITING_MESSAGE: Record<OutboxStop, string | null> = {
  offline: "Saved. It'll be posted when you're back online.",
  unavailable:
    "Saved. We can't reach GigForTips right now, so it'll post automatically.",
  too_many_requests:
    "Saved. You've posted a lot in a few minutes, so it'll post automatically soon.",
  unauthenticated: null,
};

export function isBlank(draft: GigDraft): boolean {
  return (
    draft.title.trim() === "" &&
    draft.description.trim() === "" &&
    draft.category === "" &&
    draft.price === DEFAULT_PRICE
  );
}

export function toFieldErrors(issues: FieldIssue[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const field = (
      issue.field === "priceCents" ? "price" : issue.field
    ) as DraftField;
    if (field in EMPTY_DRAFT && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

export type PriceView = {
  priceCents: number | null;
  priceValid: boolean;
  currentDollars: number;
  amountLabel: string;
  canDecrease: boolean;
  canIncrease: boolean;
  submitLabel: string;
};

export function priceViewOf(price: string): PriceView {
  const parsed = parsePriceToCents(price);
  const valid =
    parsed !== null &&
    parsed >= GIG_LIMITS.priceMinCents &&
    parsed <= GIG_LIMITS.priceMaxCents;
  const priceCents = valid ? parsed : null;
  const currentDollars =
    parsed !== null ? Math.round(parsed / 100) : Number(DEFAULT_PRICE);
  const typed = price.replace(/^\$/, "").trim();

  return {
    priceCents,
    priceValid: valid,
    currentDollars,
    amountLabel: `$${typed === "" ? "0" : typed}`,
    canDecrease: currentDollars > MIN_DOLLARS,
    canIncrease: currentDollars < MAX_DOLLARS,
    submitLabel:
      priceCents !== null ? `Post for ${formatMoney(priceCents)}` : "Post gig",
  };
}

export function steppedDollars(current: number, delta: 1 | -1): number {
  return Math.min(MAX_DOLLARS, Math.max(MIN_DOLLARS, current + delta));
}

export type PreviewOwner = {
  id: string | null;
  name: string;
  avatar: AvatarChoice | null;
};

export function previewGigOf(
  draft: GigDraft,
  priceCents: number | null,
  owner: PreviewOwner,
  openedAt: string,
): Gig {
  return {
    id: "preview",
    title: draft.title.trim() || "Your gig title",
    description: draft.description.trim(),
    category: draft.category || "other",
    priceCents: priceCents ?? 0,
    status: "open",
    version: 1,
    createdAt: openedAt,
    updatedAt: openedAt,
    acceptedAt: null,
    completedAt: null,
    cancelledAt: null,
    cancelReason: null,
    ownerId: owner.id,
    ownerName: owner.name,
    ownerAvatar: owner.avatar,
    isMine: true,
    workerId: null,
    workerName: null,
    workerAvatar: null,
    contact: null,
    myRating: null,
    lastRelease: null,
    allowedActions: [],
  };
}

export function previewCategoryLabelOf(
  categoryId: string,
  categories: readonly GigCategory[],
): string {
  if (!categoryId) return "Pick a category";
  return categories.find((c) => c.id === categoryId)?.label ?? "Other";
}
