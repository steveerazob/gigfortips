import { container } from "@/composition/container";
import type { Gig } from "@/domain/entities/Gig";
import type { GigError } from "@/domain/errors/GigError";
import { useToastStore } from "@/presentation/toast/toastStore";
import type { QueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { gigKeys } from "./gigQueries";
import { getDomainError, getErrorKind, unwrap } from "./resultError";

export const gigMutationKeys = {
  complete: ["gigs", "complete"] as const,
};

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 10_000;

function completeErrorMessage(error: GigError): string | null {
  switch (error.kind) {
    case "not_in_progress":
      return "This gig isn't in progress anymore.";
    case "not_owner":
      return "Only the student who posted this gig can do that.";
    case "not_found":
      return "This gig is no longer available.";
    case "offline":
      return "You're offline. Open the gig and try again when you're connected.";
    case "unavailable":
      return "We couldn't confirm. Open the gig and tap Mark as done again: it's safe.";
    case "unauthenticated":
      return null;
    default:
      return "Couldn't mark the gig as done. Please try again.";
  }
}

export function registerMutationDefaults(queryClient: QueryClient): void {
  queryClient.setMutationDefaults(gigMutationKeys.complete, {
    mutationFn: async (gigId: string): Promise<Gig> =>
      unwrap(await container.gigs.completeGig(gigId)),

    retry: (failureCount, error) =>
      failureCount < MAX_RETRIES && getErrorKind(error) === "unavailable",
    retryDelay: (attempt) =>
      Math.random() * Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt),

    onSuccess: (gig) => {
      queryClient.setQueryData(gigKeys.detail(gig.id), gig);
      void queryClient.invalidateQueries({ queryKey: gigKeys.feeds() });
      void queryClient.invalidateQueries({ queryKey: gigKeys.mines() });
      void queryClient.invalidateQueries({ queryKey: gigKeys.summary() });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      useToastStore.getState().show("Marked as done");
    },

    onError: (error, gigId) => {
      const gigError = getDomainError<GigError>(error) ?? {
        kind: "unexpected" as const,
      };
      void queryClient.invalidateQueries({ queryKey: gigKeys.detail(gigId) });
      void queryClient.invalidateQueries({ queryKey: gigKeys.mines() });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const message = completeErrorMessage(gigError);
      if (message) useToastStore.getState().show(message);
    },
  });
}
