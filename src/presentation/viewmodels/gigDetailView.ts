import type { Gig, GigAction, GigCategory } from "@/domain/entities/Gig";
import type { GigError } from "@/domain/errors/GigError";
import { formatMoney } from "@/ui/format";
import {
    BACK_OUT_LINK,
    backOutActionOf,
    type BackOutAction,
} from "./backOutCopy";
import {
    describeStatus,
    timelineSteps,
    type StatusTone,
    type TimelineStep,
} from "./gigDetailCopy";

export type GigDetailState =
  | { status: "loading" }
  | { status: "success"; gig: Gig }
  | { status: "not_found" }
  | { status: "offline" }
  | { status: "error"; message: string };

export type DetailQuerySnapshot = {
  data: Gig | undefined;
  status: "pending" | "error" | "success";
  fetchStatus: "fetching" | "paused" | "idle";
  errorKind: GigError["kind"] | undefined;
};

function isOffline(query: DetailQuerySnapshot): boolean {
  return query.fetchStatus === "paused" || query.errorKind === "offline";
}

export function detailStateOf(query: DetailQuerySnapshot): GigDetailState {
  if (query.errorKind === "not_found") return { status: "not_found" };
  if (query.data) return { status: "success", gig: query.data };
  if (isOffline(query)) return { status: "offline" };
  if (query.status === "error") {
    return {
      status: "error",
      message: "We couldn't load this gig. Please try again.",
    };
  }
  return { status: "loading" };
}

export function staleNoticeOf(query: DetailQuerySnapshot): string | null {
  if (!query.data) return null;
  if (isOffline(query)) return "You're offline · this gig may have changed";
  if (query.status === "error") {
    return "Couldn't refresh · showing the last version";
  }
  return null;
}

const ACTION_PRIORITY: readonly GigAction[] = ["accept", "complete", "cancel"];

export type GigDetailView = {
  status: { label: string; tone: StatusTone; detail: string } | null;
  timeline: TimelineStep[];
  primaryAction: GigAction | null;
  backOut: { action: BackOutAction; prompt: string; label: string } | null;
  queuedNotice: string | null;
  acceptLabel: string;
  categoryLabel: string;
};

const NO_GIG_VIEW: GigDetailView = {
  status: null,
  timeline: [],
  primaryAction: null,
  backOut: null,
  queuedNotice: null,
  acceptLabel: "Accept",
  categoryLabel: "",
};

export function gigDetailViewOf(
  gig: Gig | null,
  categories: readonly GigCategory[],
  queuedPaused: boolean,
): GigDetailView {
  if (!gig) return NO_GIG_VIEW;

  const backOutKind = backOutActionOf(gig);
  const backOutAction = queuedPaused ? null : backOutKind;
  const primaryAction =
    ACTION_PRIORITY.find(
      (action) => gig.allowedActions.includes(action) && action !== backOutKind,
    ) ?? null;

  return {
    status: describeStatus(gig),
    timeline: timelineSteps(gig),
    primaryAction,
    backOut: backOutAction
      ? { action: backOutAction, ...BACK_OUT_LINK[backOutAction] }
      : null,
    queuedNotice:
      queuedPaused && primaryAction === "complete"
        ? "Marked as done. It'll be sent when you're back online."
        : null,
    acceptLabel: `Accept for ${formatMoney(gig.priceCents)}`,
    categoryLabel:
      categories.find((c) => c.id === gig.category)?.label ?? gig.category,
  };
}
