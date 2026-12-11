import type { Gig } from "./Gig";

const GIG_LINK_PREFIX = "gigfortips://gig/";
const GIG_ID = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_LINK_LENGTH = 128;

export function isValidGigId(id: string): boolean {
  return GIG_ID.test(id);
}

export function buildGigLink(id: string): string {
  return `${GIG_LINK_PREFIX}${id}`;
}

export function parseGigLink(text: string): string | null {
  if (text.length > MAX_LINK_LENGTH) return null;
  const link = text.trim();
  if (!link.startsWith(GIG_LINK_PREFIX)) return null;
  const id = link.slice(GIG_LINK_PREFIX.length);
  return isValidGigId(id) ? id : null;
}

export function canShareGig(gig: Gig): boolean {
  return gig.isMine && gig.status === "open";
}
