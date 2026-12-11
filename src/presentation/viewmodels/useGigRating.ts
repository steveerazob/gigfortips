import type { Gig } from "@/domain/entities/Gig";
import { rateGig, ratingErrorMessage } from "@/presentation/rating/rateGig";
import { useToastStore } from "@/presentation/toast/toastStore";
import { firstName } from "@/ui/format";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useCallback } from "react";

export type GigRatingView = {
  rateeName: string;
  hint: string;
  savedStars: number | null;
  submit: (stars: number) => Promise<boolean>;
};

export function useGigRating(gig: Gig | null): GigRatingView | null {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.show);

  const rateeName = gig
    ? firstName(gig.isMine ? (gig.workerName ?? "the student") : gig.ownerName)
    : "";

  const submit = useCallback(
    async (stars: number): Promise<boolean> => {
      if (!gig) return false;
      const result = await rateGig(queryClient, gig, stars);
      if (result.ok) {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
        showToast(`Thanks! You rated ${rateeName}.`);
        return true;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(ratingErrorMessage(result.error), "info");
      return false;
    },
    [gig, queryClient, showToast, rateeName],
  );

  if (!gig) return null;
  const canRate = gig.allowedActions.includes("rate");
  if (!canRate && gig.myRating === null) return null;
  const hint =
    gig.status === "cancelled"
      ? `${rateeName} cancelled after you'd committed. How did they handle it?`
      : "How was working together? It helps other students choose.";
  return { rateeName, hint, savedStars: gig.myRating, submit };
}
