import { container } from "@/composition/container";
import type { GigCategory, MyGigsRole } from "@/domain/entities/Gig";
import type { PendingGig } from "@/domain/entities/PendingGig";
import {
    categoriesQuery,
    gigDetailQuery,
    gigKeys,
    myGigsQuery,
    outboxKeys,
    pendingGigsQuery,
} from "@/presentation/query/gigQueries";
import { gigsFromPages } from "@/presentation/query/pagedGigs";
import { pagedListState } from "@/presentation/query/pagedListState";
import { useToastStore } from "@/presentation/toast/toastStore";
import {
    onlineManager,
    useInfiniteQuery,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useCallback, useMemo, useState } from "react";

const NO_CATEGORIES: GigCategory[] = [];
const NO_PENDING: PendingGig[] = [];

export const MY_GIGS_ROLES: readonly { id: MyGigsRole; label: string }[] = [
  { id: "posted", label: "Posted" },
  { id: "working", label: "Working on" },
];

function errorMessage(kind: string | null): string {
  switch (kind) {
    case "unavailable":
      return "We can't reach GigForTips right now. Try again in a moment.";
    case "unauthenticated":
      return "Your session has expired. Please sign in again.";
    default:
      return "Something went wrong while loading your gigs.";
  }
}

export function useMyGigsViewModel() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.show);
  const [role, setRole] = useState<MyGigsRole>("posted");
  const [refreshing, setRefreshing] = useState(false);

  const categoriesResult = useQuery(categoriesQuery());
  const list = useInfiniteQuery(myGigsQuery(role));
  const pendingResult = useQuery(pendingGigsQuery());
  const {
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    fetchNextPage,
    refetch,
  } = list;

  const categories = categoriesResult.data ?? NO_CATEGORIES;

  const labels = useMemo(
    () => new Map(categories.map((c) => [c.id, c.label])),
    [categories],
  );

  const gigs = useMemo(() => gigsFromPages(list.data?.pages), [list.data]);

  const pending =
    role === "posted" ? (pendingResult.data ?? NO_PENDING) : NO_PENDING;

  const { state, notice } = pagedListState(list, gigs, errorMessage);

  const selectRole = useCallback((next: MyGigsRole) => setRole(next), []);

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

  const loadMore = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage || isFetching) return;
    void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, isFetching, fetchNextPage]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const refreshIfStale = useCallback(() => {
    void queryClient.refetchQueries(
      { queryKey: gigKeys.mine(role), type: "active", stale: true },
      { cancelRefetch: false },
    );
  }, [queryClient, role]);

  const discardPending = useCallback(
    async (opId: string) => {
      await container.outbox.discard(opId);
      void queryClient.invalidateQueries({ queryKey: outboxKeys.all });
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      showToast("Gig discarded");
    },
    [queryClient, showToast],
  );

  const prefetchGig = useCallback(
    (id: string) => {
      void queryClient.prefetchQuery(gigDetailQuery(id));
    },
    [queryClient],
  );

  const categoryLabel = useCallback(
    (id: string) => labels.get(id) ?? "Gig",
    [labels],
  );

  return {
    role,
    roles: MY_GIGS_ROLES,
    selectRole,
    state,
    notice,
    pending,
    discardPending,
    categoryLabel,
    refreshing,
    refresh,
    refreshIfStale,
    loadMore,
    loadingMore: isFetchingNextPage,
    hasMore: hasNextPage,
    retry,
    prefetchGig,
  };
}
