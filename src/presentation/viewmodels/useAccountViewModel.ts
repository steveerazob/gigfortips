import {
    gigKeys,
    pendingGigsQuery,
    summaryQuery,
} from "@/presentation/query/gigQueries";
import { onlineManager, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { formatMemberSince, summaryViewOf } from "./accountSummary";
import { useAppLockSetting } from "./useAppLockSetting";
import { useProfileViewModel } from "./useProfileViewModel";

export type { ActivityRow, Stat, StatsState } from "./accountSummary";
export type { AppLockSetting } from "./useAppLockSetting";

export function useAccountViewModel() {
  const { user, signOut } = useProfileViewModel();
  const queryClient = useQueryClient();
  const summary = useQuery(summaryQuery());
  const pendingCount = useQuery(pendingGigsQuery()).data?.length ?? 0;
  const { refetch } = summary;

  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const { appLock, toggleAppLock, checkLockAvailability } =
    useAppLockSetting(user);

  const { statsState, notice, stats, activity } = summaryViewOf(summary);

  const refreshIfStale = useCallback(() => {
    void queryClient.refetchQueries(
      { queryKey: gigKeys.summary(), type: "active", stale: true },
      { cancelRefetch: false },
    );
    void checkLockAvailability();
  }, [queryClient, checkLockAvailability]);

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

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const confirmSignOut = useCallback(async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }, [signOut, signingOut]);

  return {
    user,
    memberSince: user ? formatMemberSince(user.createdAt) : null,
    statsState,
    stats,
    activity,
    notice,
    pendingCount,
    appLock,
    toggleAppLock,
    refreshing,
    refresh,
    refreshIfStale,
    retry,
    signingOut,
    signOut: confirmSignOut,
  };
}
