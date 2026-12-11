import { container } from "@/composition/container";
import type { MyGigsRole } from "@/domain/entities/Gig";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { unwrap } from "./resultError";

export const gigKeys = {
  all: ["gigs"] as const,
  feeds: () => [...gigKeys.all, "feed"] as const,
  feed: (category: string | null) =>
    [...gigKeys.feeds(), { category }] as const,
  mines: () => [...gigKeys.all, "mine"] as const,
  mine: (role: MyGigsRole) => [...gigKeys.mines(), { role }] as const,
  summary: () => [...gigKeys.all, "summary"] as const,
  details: () => [...gigKeys.all, "detail"] as const,
  detail: (id: string) => [...gigKeys.details(), id] as const,
  categories: () => [...gigKeys.all, "categories"] as const,
  tipGuide: () => [...gigKeys.all, "tip-guide"] as const,
};

export const outboxKeys = {
  all: ["outbox"] as const,
  pending: () => [...outboxKeys.all, "pending"] as const,
};

const FEED_STALE_MS = 2 * 60 * 1000;

export const feedQuery = (category: string | null) =>
  infiniteQueryOptions({
    queryKey: gigKeys.feed(category),
    staleTime: FEED_STALE_MS,
    queryFn: async ({ pageParam, signal }) =>
      unwrap(
        await container.gigs.listFeed(
          { category: category ?? undefined, pageToken: pageParam },
          signal,
        ),
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextPageToken,
  });

export const myGigsQuery = (role: MyGigsRole) =>
  infiniteQueryOptions({
    queryKey: gigKeys.mine(role),
    queryFn: async ({ pageParam, signal }) =>
      unwrap(
        await container.gigs.listMyGigs({ role, pageToken: pageParam }, signal),
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextPageToken,
  });

export const pendingGigsQuery = () =>
  queryOptions({
    queryKey: outboxKeys.pending(),
    queryFn: () => container.outbox.listPending(),
    networkMode: "always",
    staleTime: Infinity,
  });

export const summaryQuery = () =>
  queryOptions({
    queryKey: gigKeys.summary(),
    queryFn: async ({ signal }) =>
      unwrap(await container.gigs.getSummary(signal)),
    staleTime: 0,
  });

export const gigDetailQuery = (id: string) =>
  queryOptions({
    queryKey: gigKeys.detail(id),
    queryFn: async ({ signal }) =>
      unwrap(await container.gigs.getGig(id, signal)),
    staleTime: 0,
  });

export const tipGuideQuery = () =>
  queryOptions({
    queryKey: gigKeys.tipGuide(),
    queryFn: async ({ signal }) =>
      unwrap(await container.gigs.getTipGuide(signal)),
    staleTime: 10 * 60 * 1000,
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: gigKeys.categories(),
    queryFn: async ({ signal }) =>
      unwrap(await container.gigs.listCategories(signal)),
    staleTime: 60 * 60 * 1000,
  });
