import type { CancelReason, Gig, ReleaseReason } from "@/domain/entities/Gig";
import {
    CANCEL_REASONS,
    GRACE_PERIOD_MS,
    isPastGracePeriod,
    RELEASE_REASONS,
} from "@/domain/rules/backOutRules";
import { firstName } from "@/ui/format";

export type BackOutAction = "release" | "cancel";

export type BackOutRequest =
  | { action: "release"; reason: ReleaseReason }
  | { action: "cancel"; reason: CancelReason };

export type BackOutOutcome = "done" | "changed" | "failed";

type ReasonCopy = { label: string; theirs: string };

export const RELEASE_REASON_COPY: Record<ReleaseReason, ReasonCopy> = {
  no_time: {
    label: "I don't have time anymore",
    theirs: "They don't have time anymore.",
  },
  by_mistake: {
    label: "I accepted it by mistake",
    theirs: "They accepted it by mistake.",
  },
  something_came_up: {
    label: "Something came up",
    theirs: "Something came up.",
  },
};

export const CANCEL_REASON_COPY: Record<CancelReason, ReasonCopy> = {
  not_needed: {
    label: "I don't need it anymore",
    theirs: "They don't need it anymore.",
  },
  solved_it: {
    label: "I solved it another way",
    theirs: "They solved it another way.",
  },
  something_came_up: {
    label: "Something came up",
    theirs: "Something came up.",
  },
};

export const BACK_OUT_LINK: Record<
  BackOutAction,
  { prompt: string; label: string }
> = {
  release: { prompt: "Can't do it anymore?", label: "Release gig" },
  cancel: { prompt: "Plans changed?", label: "Cancel gig" },
};

export type BackOutOption = { request: BackOutRequest; label: string };

export type BackOutCopy = {
  action: BackOutAction;
  title: string;
  body: string;
  warning: string | null;
  confirmLabel: string;
  keepLabel: string;
  options: BackOutOption[];
};

const GRACE_MINUTES = GRACE_PERIOD_MS / 60_000;

function releaseCopy(gig: Gig): BackOutCopy {
  return {
    action: "release",
    title: "Release this gig?",
    body: `It goes back to the feed so another student can take it. ${firstName(gig.ownerName)} will see your reason.`,
    warning: "You won't be able to accept this gig again.",
    confirmLabel: "Release gig",
    keepLabel: "Keep gig",
    options: RELEASE_REASONS.map((reason) => ({
      request: { action: "release", reason },
      label: RELEASE_REASON_COPY[reason].label,
    })),
  };
}

function cancelCopy(gig: Gig, now: number): BackOutCopy {
  const worker = firstName(gig.workerName ?? "The student");
  return {
    action: "cancel",
    title: "Cancel this gig?",
    body: `${worker} already accepted it. They'll see your reason.`,
    warning: isPastGracePeriod(gig.acceptedAt, now)
      ? `${worker} accepted it more than ${GRACE_MINUTES} minutes ago, so they'll be able to rate how you handled it.`
      : null,
    confirmLabel: "Cancel gig",
    keepLabel: "Keep gig",
    options: CANCEL_REASONS.map((reason) => ({
      request: { action: "cancel", reason },
      label: CANCEL_REASON_COPY[reason].label,
    })),
  };
}

export function backOutActionOf(gig: Gig): BackOutAction | null {
  if (gig.status !== "accepted") return null;
  if (gig.allowedActions.includes("release")) return "release";
  if (gig.allowedActions.includes("cancel")) return "cancel";
  return null;
}

export function backOutCopyOf(gig: Gig, now: number): BackOutCopy | null {
  switch (backOutActionOf(gig)) {
    case "release":
      return releaseCopy(gig);
    case "cancel":
      return cancelCopy(gig, now);
    default:
      return null;
  }
}
