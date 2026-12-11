import type { Gig, GigStatus } from "@/domain/entities/Gig";
import {
    useBannerStore,
    type Banner,
} from "@/presentation/notifications/bannerStore";
import { gigKeys, myGigsQuery } from "@/presentation/query/gigQueries";
import { gigsFromPages } from "@/presentation/query/pagedGigs";
import { firstName } from "@/ui/format";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useEffect, useRef } from "react";

const WATCH_MS = 30_000;

type NewBanner = Omit<Banner, "id">;

function hasActiveGig(pages: readonly { gigs: Gig[] }[] | undefined): boolean {
  return gigsFromPages(pages).some(
    (gig) => gig.status === "open" || gig.status === "accepted",
  );
}

function acceptedBanner(accepted: Gig[]): NewBanner {
  const first = accepted[0];
  return accepted.length === 1
    ? {
        title: `${first.workerName ?? "A student"} accepted your gig`,
        body: first.title,
        gigId: first.id,
      }
    : {
        title: `${accepted.length} of your gigs were accepted`,
        body: first.title,
        gigId: first.id,
      };
}

function releasedBanner(released: Gig[]): NewBanner {
  const first = released[0];
  const worker = first.lastRelease
    ? firstName(first.lastRelease.workerName)
    : "A student";
  return released.length === 1
    ? {
        title: `${worker} released your gig`,
        body: `${first.title} · It's back in the feed`,
        gigId: first.id,
      }
    : {
        title: `${released.length} of your gigs are back in the feed`,
        body: first.title,
        gigId: first.id,
      };
}

export function useAcceptedWatcher(enabled: boolean): void {
  const showBanner = useBannerStore((s) => s.show);
  const queryClient = useQueryClient();

  const posted = useInfiniteQuery({
    ...myGigsQuery("posted"),
    enabled,
    refetchInterval: (query) =>
      hasActiveGig(query.state.data?.pages) ? WATCH_MS : false,
  });

  const seen = useRef<Map<string, GigStatus> | null>(null);

  useEffect(() => {
    if (!enabled) {
      seen.current = null;
      return;
    }
    if (!posted.data) return;

    const gigs = gigsFromPages(posted.data.pages);
    const previous = seen.current;
    seen.current = new Map(gigs.map((gig) => [gig.id, gig.status]));
    if (!previous) return;

    const accepted = gigs.filter(
      (gig) => gig.status === "accepted" && previous.get(gig.id) === "open",
    );
    const released = gigs.filter(
      (gig) => gig.status === "open" && previous.get(gig.id) === "accepted",
    );
    if (accepted.length === 0 && released.length === 0) return;

    for (const gig of [...accepted, ...released]) {
      void queryClient.invalidateQueries({ queryKey: gigKeys.detail(gig.id) });
    }

    if (accepted.length > 0) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showBanner(acceptedBanner(accepted));
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showBanner(releasedBanner(released));
  }, [enabled, posted.data, showBanner, queryClient]);
}
