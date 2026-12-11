import type { Gig } from "@/domain/entities/Gig";
import {
    feedQuery,
    gigKeys,
    myGigsQuery,
} from "@/presentation/query/gigQueries";
import { gigsFromPages } from "@/presentation/query/pagedGigs";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { useMyAvatar } from "@/presentation/viewmodels/useMyAvatar";
import { dayLabel, greetingFor, isDaytime, isFresh } from "@/ui/format";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

const MAX_NEW_TODAY = 10;

export type NextStep = {
  kind: "markDone" | "working";
  gig: Gig;
  eyebrow: string;
  title: string;
};

export function useHomeHeaderViewModel() {
  const queryClient = useQueryClient();
  const user = useSessionStore((s) =>
    s.session.status === "signedIn" ? s.session.user : null,
  );
  const avatar = useMyAvatar();

  const allFeed = useInfiniteQuery(feedQuery(null));
  const posted = useInfiniteQuery(myGigsQuery("posted"));
  const working = useInfiniteQuery(myGigsQuery("working"));

  const newToday = useMemo(
    () =>
      gigsFromPages(allFeed.data?.pages)
        .filter(
          (gig) =>
            gig.status === "open" && !gig.isMine && isFresh(gig.createdAt),
        )
        .slice(0, MAX_NEW_TODAY),
    [allFeed.data],
  );

  const nextStep = useMemo<NextStep | null>(() => {
    const waiting = gigsFromPages(posted.data?.pages).find(
      (gig) => gig.status === "accepted",
    );
    if (waiting) {
      return {
        kind: "markDone",
        gig: waiting,
        eyebrow: `Your gig · ${waiting.workerName ?? "A student"} is on it`,
        title: "Mark it as done",
      };
    }
    const doing = gigsFromPages(working.data?.pages).find(
      (gig) => gig.status === "accepted",
    );
    if (doing) {
      return {
        kind: "working",
        gig: doing,
        eyebrow: `For ${doing.ownerName}`,
        title: "You're doing this gig",
      };
    }
    return null;
  }, [posted.data, working.data]);

  const refreshIfStale = useCallback(() => {
    void queryClient.refetchQueries(
      { queryKey: gigKeys.mines(), type: "active", stale: true },
      { cancelRefetch: false },
    );
  }, [queryClient]);

  const now = new Date();
  const displayName = user?.displayName ?? "";

  return {
    dayLabel: dayLabel(now),
    daytime: isDaytime(now),
    greeting: greetingFor(now),
    firstName: displayName.split(" ")[0] ?? "",
    displayName,
    avatar,
    nextStep,
    newToday,
    refreshIfStale,
  };
}
