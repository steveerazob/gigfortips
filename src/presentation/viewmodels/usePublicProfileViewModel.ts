import type { PublicProfile } from "@/domain/entities/Profile";
import type { ProfileError } from "@/domain/errors/ProfileError";
import { profileQuery } from "@/presentation/query/profileQueries";
import { getDomainError } from "@/presentation/query/resultError";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { onlineManager, useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";

export type PublicProfileState =
  | { status: "loading" }
  | { status: "success"; profile: PublicProfile }
  | { status: "not_found" }
  | { status: "offline" }
  | { status: "error" };

export function usePublicProfileViewModel(userId: string) {
  const myId = useSessionStore((s) =>
    s.session.status === "signedIn" ? s.session.user.id : null,
  );
  const query = useQuery(profileQuery(userId));
  const { refetch } = query;
  const [refreshing, setRefreshing] = useState(false);

  const errorKind = getDomainError<ProfileError>(query.error)?.kind;
  const isOffline = query.fetchStatus === "paused" || errorKind === "offline";

  let state: PublicProfileState;
  if (errorKind === "not_found") state = { status: "not_found" };
  else if (query.data) state = { status: "success", profile: query.data };
  else if (isOffline) state = { status: "offline" };
  else if (query.status === "error") state = { status: "error" };
  else state = { status: "loading" };

  const refresh = useCallback(async () => {
    if (!onlineManager.isOnline()) {
      void refetch();
      return;
    }
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  return {
    state,
    isMe: userId === myId,
    notice:
      query.data && isOffline
        ? "You're offline · this may be out of date"
        : null,
    refreshing,
    refresh,
    retry: () => void refetch(),
  };
}
