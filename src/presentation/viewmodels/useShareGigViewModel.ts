import { buildGigLink, canShareGig } from "@/domain/entities/GigLink";
import { gigDetailQuery } from "@/presentation/query/gigQueries";
import { formatMoney } from "@/ui/format";
import { useQuery } from "@tanstack/react-query";

export type ShareState = "loading" | "ready" | "not_shareable" | "unavailable";

export function useShareGigViewModel(id: string) {
  const query = useQuery(gigDetailQuery(id));
  const gig = query.data ?? null;

  let state: ShareState;
  if (gig) {
    state = canShareGig(gig) ? "ready" : "not_shareable";
  } else if (query.status === "pending" && query.fetchStatus !== "paused") {
    state = "loading";
  } else {
    state = "unavailable";
  }

  return {
    state,
    link: gig && state === "ready" ? buildGigLink(gig.id) : null,
    title: gig?.title ?? "",
    price: gig ? formatMoney(gig.priceCents) : "",
  };
}
