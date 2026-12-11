import type { Gig, GigAction } from "@/domain/entities/Gig";
import type { DeviceAuthError } from "@/domain/errors/DeviceAuthError";
import type { GigError } from "@/domain/errors/GigError";
import { firstName, formatMoment } from "@/ui/format";
import { CANCEL_REASON_COPY, RELEASE_REASON_COPY } from "./backOutCopy";

export type OnlineAction = Exclude<GigAction, "complete" | "rate">;

const ACTION_VERB: Record<OnlineAction, string> = {
  accept: "Accept",
  cancel: "Cancel gig",
  release: "Release gig",
};

export const DONE_MESSAGE: Record<Exclude<OnlineAction, "accept">, string> = {
  cancel: "Gig cancelled",
  release: "Gig released. It's back in the feed for other students.",
};

function openDetail(gig: Gig): string {
  if (!gig.isMine) return "Available now. First to accept gets it.";
  if (!gig.lastRelease) return "Waiting for a student to accept it.";
  const worker = firstName(gig.lastRelease.workerName);
  const why = RELEASE_REASON_COPY[gig.lastRelease.reason].theirs;
  return `${worker} released this gig. ${why} It's back in the feed, waiting for another student.`;
}

function cancelledDetail(gig: Gig): string {
  if (gig.isMine) return "You cancelled this gig.";
  const owner = firstName(gig.ownerName);
  const why = gig.cancelReason
    ? ` ${CANCEL_REASON_COPY[gig.cancelReason].theirs}`
    : "";
  const canRate = gig.allowedActions.includes("rate") || gig.myRating !== null;
  const rating = canRate ? " You can rate how they handled it." : "";
  return `${owner} cancelled this gig.${why}${rating}`;
}

export type StatusTone = "open" | "active" | "done" | "closed";

export function describeStatus(gig: Gig): {
  label: string;
  tone: StatusTone;
  detail: string;
} {
  const worker = gig.workerName ?? "A student";
  switch (gig.status) {
    case "open":
      return {
        label: "Open",
        tone: "open",
        detail: openDetail(gig),
      };
    case "accepted":
      return {
        label: "In progress",
        tone: "active",
        detail: gig.isMine
          ? `${worker} is doing this gig. Email them to agree on the details, and mark it as done once you're happy with the work.`
          : "You accepted this gig. Email the poster to agree on when and where. They'll mark it as done when it's finished.",
      };
    case "completed":
      return {
        label: "Completed",
        tone: "done",
        detail: gig.isMine
          ? `${worker} finished this gig.`
          : "You finished this gig. Nice work.",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        tone: "closed",
        detail: cancelledDetail(gig),
      };
  }
}

export function actionMessage(
  action: OnlineAction,
  error: GigError,
): string | null {
  switch (error.kind) {
    case "offline":
      return "You're offline, so nothing changed. Try again when you're connected.";
    case "unavailable":
      return `We couldn't confirm. Tap ${ACTION_VERB[action]} again: it's safe.`;
    case "too_many_requests":
      return "Too many tries in a short time. Wait a moment and try again.";
    case "unauthenticated":
      return null;
    default:
      return "Something went wrong. Please try again.";
  }
}

export function changedMessage(
  action: OnlineAction,
  error: GigError,
): string | null {
  switch (error.kind) {
    case "already_accepted":
      return action === "accept"
        ? "Someone accepted this gig first."
        : "A student just accepted this gig. Check it before cancelling.";
    case "already_released":
      return "You released this gig, so you can't accept it again.";
    case "not_worker":
      return "Only the student doing this gig can release it.";
    case "not_in_progress":
      return "This gig isn't in progress anymore.";
    case "not_found":
      return "This gig is no longer available.";
    case "own_gig":
      return "You can't accept your own gig.";
    case "not_owner":
      return "Only the student who posted this gig can do that.";
    default:
      return null;
  }
}

export function deviceAuthMessage(error: DeviceAuthError): string | null {
  switch (error.kind) {
    case "cancelled":
      return null;
    case "locked_out":
      return "Too many tries. Unlock your phone first, then try again.";
    case "failed":
      return "We couldn't confirm it's you. Nothing changed. Try again.";
    default:
      return "Your phone couldn't check it's you right now. Try again.";
  }
}

export type TimelineState = "done" | "current" | "upcoming";

export type TimelineStep = {
  id: "posted" | "accepted" | "completed" | "cancelled";
  label: string;
  detail: string | null;
  time: string | null;
  state: TimelineState;
};

function momentOf(iso: string | null): string | null {
  return iso ? formatMoment(iso) || null : null;
}

function cancelledSteps(
  gig: Gig,
  posted: TimelineStep,
  people: { owner: string; worker: string },
): TimelineStep[] {
  const cancelled: TimelineStep = {
    id: "cancelled",
    label: "Cancelled",
    detail: gig.acceptedAt ? `by ${people.owner}` : null,
    time: momentOf(gig.cancelledAt),
    state: "done",
  };
  if (!gig.acceptedAt) return [posted, cancelled];
  const accepted: TimelineStep = {
    id: "accepted",
    label: "Accepted",
    detail: `by ${people.worker}`,
    time: momentOf(gig.acceptedAt),
    state: "done",
  };
  return [posted, accepted, cancelled];
}

export function timelineSteps(gig: Gig): TimelineStep[] {
  const owner = gig.isMine ? "you" : firstName(gig.ownerName);
  const posted: TimelineStep = {
    id: "posted",
    label: "Posted",
    detail: `by ${owner}`,
    time: momentOf(gig.createdAt),
    state: "done",
  };

  const worker = gig.isMine ? (gig.workerName ?? "A student") : "you";

  if (gig.status === "cancelled") {
    return cancelledSteps(gig, posted, { owner, worker });
  }

  const accepted: TimelineStep =
    gig.status === "open"
      ? {
          id: "accepted",
          label: "Waiting for a student",
          detail: gig.isMine
            ? "The first to accept gets it"
            : "Be the first to accept",
          time: null,
          state: "current",
        }
      : {
          id: "accepted",
          label: "Accepted",
          detail: `by ${worker}`,
          time: momentOf(gig.acceptedAt),
          state: "done",
        };

  const completed: TimelineStep =
    gig.status === "completed"
      ? {
          id: "completed",
          label: "Done",
          detail: null,
          time: momentOf(gig.completedAt),
          state: "done",
        }
      : gig.status === "accepted"
        ? {
            id: "completed",
            label: "In progress",
            detail: gig.isMine
              ? "Mark it as done when you're happy with the work"
              : `${owner} marks it as done when it's finished`,
            time: null,
            state: "current",
          }
        : {
            id: "completed",
            label: "Done",
            detail: null,
            time: null,
            state: "upcoming",
          };

  return [posted, accepted, completed];
}
