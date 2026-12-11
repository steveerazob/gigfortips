import type { Gig, GigCategory, GigPage } from "@/domain/entities/Gig";
import {
    categoriesQuery,
    feedQuery,
    gigDetailQuery,
    gigKeys,
} from "@/presentation/query/gigQueries";
import { gigsFromPages } from "@/presentation/query/pagedGigs";
import { pagedListState } from "@/presentation/query/pagedListState";
import type { ScreenState } from "@/presentation/screenState";
import {
    onlineManager,
    useInfiniteQuery,
    useQuery,
    useQueryClient,
    type InfiniteData,
    type QueryClient,
} from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

function fromAllFeed(
  queryClient: QueryClient,
  category: string | null,
): InfiniteData<GigPage, string | null> | undefined {
  if (category === null) return undefined;
  const all = queryClient.getQueryData<InfiniteData<GigPage, string | null>>(
    gigKeys.feed(null),
  );
  const gigs = gigsFromPages(all?.pages).filter(
    (gig) => gig.category === category,
  );
  if (gigs.length === 0) return undefined;
  return { pages: [{ gigs, nextPageToken: null }], pageParams: [null] };
}

const NO_CATEGORIES: GigCategory[] = [];

function feedErrorMessage(kind: string | null): string {
  switch (kind) {
    case "unavailable":
      return "We can't reach GigForTips right now. Try again in a moment.";
    case "unauthenticated":
      return "Your session has expired. Please sign in again.";
    default:
      return "Something went wrong while loading gigs.";
  }
}

export type FeedList = {
  state: ScreenState<Gig[]>;
  notice: string | null;
  refreshing: boolean;
  refresh: () => Promise<void>;
  loadMore: () => void;
  loadingMore: boolean;
  hasMore: boolean;
  retry: () => void;
};

function useFeedList(category: string | null, enabled: boolean): FeedList {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const feed = useInfiniteQuery({
    ...feedQuery(category),
    enabled,
    placeholderData: () => fromAllFeed(queryClient, category),
  });
  const {
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    fetchNextPage,
    refetch,
  } = feed;

  const gigs = useMemo(() => gigsFromPages(feed.data?.pages), [feed.data]);

  const { state, notice } = pagedListState(feed, gigs, feedErrorMessage);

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

  return {
    state,
    notice,
    refreshing,
    refresh,
    loadMore,
    loadingMore: isFetchingNextPage,
    hasMore: hasNextPage,
    retry,
  };
}

export function useFeedViewModel() {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState<string | null>(null);
  const [kept, setKept] = useState<string | null>(null);

  const categoriesResult = useQuery(categoriesQuery());
  const categories = categoriesResult.data ?? NO_CATEGORIES;

  const labels = useMemo(
    () => new Map(categories.map((c) => [c.id, c.label])),
    [categories],
  );

  const all = useFeedList(null, true);
  const keptList = useFeedList(kept, kept !== null);

  const selectCategory = useCallback((id: string | null) => {
    setCategory(id);
    if (id !== null) setKept(id);
  }, []);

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

  const labelOf = (id: string | null) => (id ? (labels.get(id) ?? null) : null);

  return {
    categories,
    selectedCategory: category,
    selectedLabel: labelOf(category),
    categoryLabel,
    selectCategory,
    prefetchGig,
    all,
    kept: kept === null ? null : keptList,
    keptLabel: labelOf(kept),
    active: category === null ? all : keptList,
  };
}
