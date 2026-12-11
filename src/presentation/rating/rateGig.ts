import { container } from "@/composition/container";
import type { Gig } from "@/domain/entities/Gig";
import type { GigError } from "@/domain/errors/GigError";
import type { Result } from "@/domain/result";
import { gigKeys } from "@/presentation/query/gigQueries";
import { profileKeys } from "@/presentation/query/profileQueries";
import type { QueryClient } from "@tanstack/react-query";

export async function rateGig(
  queryClient: QueryClient,
  gig: Gig,
  stars: number,
): Promise<Result<number, GigError>> {
  const result = await container.gigs.rateGig(gig.id, stars);
  if (!result.ok && result.error.kind === "already_rated") {
    void queryClient.invalidateQueries({ queryKey: gigKeys.detail(gig.id) });
  }
  if (result.ok) {
    queryClient.setQueryData<Gig>(gigKeys.detail(gig.id), (old) =>
      old
        ? {
            ...old,
            myRating: result.value,
            allowedActions: old.allowedActions.filter((a) => a !== "rate"),
          }
        : old,
    );
    const rateeId = gig.isMine ? gig.workerId : gig.ownerId;
    if (rateeId) {
      void queryClient.invalidateQueries({
        queryKey: profileKeys.detail(rateeId),
      });
    }
  }
  return result;
}

export function ratingErrorMessage(error: GigError): string {
  switch (error.kind) {
    case "offline":
      return "You're offline, so your rating wasn't saved. Try again when you're connected.";
    case "unavailable":
      return "We couldn't save your rating. Try again in a moment.";
    case "not_completed":
      return "You can rate this gig once it's done.";
    case "already_rated":
      return "You already rated this gig. Ratings are final.";
    case "not_found":
      return "This gig is no longer available.";
    default:
      return "Couldn't save your rating. Please try again.";
  }
}
