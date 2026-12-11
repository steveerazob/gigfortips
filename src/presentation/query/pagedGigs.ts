import type { Gig } from "@/domain/entities/Gig";

export function gigsFromPages(
  pages: readonly { gigs: Gig[] }[] | undefined,
): Gig[] {
  const seen = new Set<string>();
  const list: Gig[] = [];
  for (const page of pages ?? []) {
    for (const gig of page.gigs) {
      if (!seen.has(gig.id)) {
        seen.add(gig.id);
        list.push(gig);
      }
    }
  }
  return list;
}
