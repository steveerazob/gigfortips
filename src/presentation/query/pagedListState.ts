import type { Gig } from "@/domain/entities/Gig";
import { getErrorKind } from "@/presentation/query/resultError";
import {
    empty,
    failure,
    loading,
    offline,
    success,
    type ScreenState,
} from "@/presentation/screenState";

export type PagedListQuery = {
  data: unknown; // undefined = todavía no hay datos
  error: unknown;
  status: "pending" | "error" | "success";
  fetchStatus: "fetching" | "paused" | "idle";
  isRefetching: boolean;
  isRefetchError: boolean;
};

export function pagedListState(
  query: PagedListQuery,
  gigs: Gig[],
  errorMessage: (kind: string | null) => string,
): { state: ScreenState<Gig[]>; notice: string | null } {
  const errorKind = getErrorKind(query.error);
  const isOfflineNow =
    query.fetchStatus === "paused" || errorKind === "offline";

  if (query.data === undefined) {
    if (isOfflineNow) return { state: offline<Gig[]>(null), notice: null };
    if (query.status === "error") {
      return { state: failure(errorMessage(errorKind)), notice: null };
    }
    return { state: loading(), notice: null };
  }

  const state: ScreenState<Gig[]> =
    gigs.length === 0 ? empty() : success(gigs, query.isRefetching);
  if (isOfflineNow) {
    return { state, notice: "You're offline · showing saved gigs" };
  }
  if (query.isRefetchError) {
    return { state, notice: "Couldn't refresh. Showing the last update." };
  }
  return { state, notice: null };
}
