import type { Gig } from "./gigRepository";

export type GigAction = "accept" | "cancel" | "complete" | "release" | "rate";

export const GRACE_PERIOD_MS = 10 * 60 * 1000;

export type ViewerFacts = { hasRated: boolean; hasReleased: boolean };

const NO_FACTS: ViewerFacts = { hasRated: false, hasReleased: false };

export type GigContact = {
  role: "owner" | "worker";
  displayName: string;
  email: string;
};

export function isParticipant(viewerId: string, gig: Gig): boolean {
  return gig.ownerId === viewerId || gig.workerId === viewerId;
}

export function canView(viewerId: string, gig: Gig): boolean {
  return gig.status === "open" || isParticipant(viewerId, gig);
}

export function cancelledLate(gig: Gig): boolean {
  if (gig.status !== "cancelled" || !gig.workerId) return false;
  if (!gig.acceptedAt || !gig.cancelledAt) return false;
  return (
    Date.parse(gig.cancelledAt) - Date.parse(gig.acceptedAt) > GRACE_PERIOD_MS
  );
}

export function canRate(viewerId: string, gig: Gig): boolean {
  if (gig.status === "completed") return isParticipant(viewerId, gig);
  return gig.workerId === viewerId && cancelledLate(gig);
}

export function allowedActions(
  viewerId: string,
  gig: Gig,
  facts: ViewerFacts = NO_FACTS,
): GigAction[] {
  const isOwner = gig.ownerId === viewerId;
  switch (gig.status) {
    case "open":
      if (isOwner) return ["cancel"];
      return facts.hasReleased ? [] : ["accept"];
    case "accepted":
      if (isOwner) return ["complete", "cancel"];
      return gig.workerId === viewerId ? ["release"] : [];
    case "completed":
    case "cancelled":
      return canRate(viewerId, gig) && !facts.hasRated ? ["rate"] : [];
  }
}

export function rateeFor(viewerId: string, gig: Gig): string | null {
  if (viewerId === gig.ownerId) return gig.workerId;
  if (viewerId === gig.workerId) return gig.ownerId;
  return null;
}

export function contactFor(viewerId: string, gig: Gig): GigContact | null {
  if (gig.status !== "accepted" && gig.status !== "completed") return null;
  if (!gig.workerId || !gig.workerName || !gig.workerEmail) return null;

  if (viewerId === gig.ownerId) {
    return {
      role: "worker",
      displayName: gig.workerName,
      email: gig.workerEmail,
    };
  }
  if (viewerId === gig.workerId) {
    return {
      role: "owner",
      displayName: gig.ownerName,
      email: gig.ownerEmail,
    };
  }
  return null;
}
