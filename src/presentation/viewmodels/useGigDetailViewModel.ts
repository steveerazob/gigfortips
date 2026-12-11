import type { GigCategory } from "@/domain/entities/Gig";
import type { GigError } from "@/domain/errors/GigError";
import {
    categoriesQuery,
    gigDetailQuery,
} from "@/presentation/query/gigQueries";
import { getDomainError } from "@/presentation/query/resultError";
import { onlineManager, useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import {
    detailStateOf,
    gigDetailViewOf,
    staleNoticeOf,
    type DetailQuerySnapshot,
} from "./gigDetailView";
import { useGigDetailActions } from "./useGigDetailActions";

export type { StatusTone, TimelineStep } from "./gigDetailCopy";
export type { GigDetailState, GigDetailView } from "./gigDetailView";
export type { ActionRequest } from "./useGigDetailActions";

const NO_CATEGORIES: GigCategory[] = [];

export function useGigDetailViewModel(id: string) {
  const query = useQuery(gigDetailQuery(id));
  const categories = useQuery(categoriesQuery()).data ?? NO_CATEGORIES;
  const { refetch } = query;

  const snapshot: DetailQuerySnapshot = {
    data: query.data,
    status: query.status,
    fetchStatus: query.fetchStatus,
    errorKind: getDomainError<GigError>(query.error)?.kind,
  };
  const state = detailStateOf(snapshot);
  const gig = state.status === "success" ? state.gig : null;

  const actions = useGigDetailActions(id, gig);
  const { clearActionError } = actions;
  const view = gigDetailViewOf(gig, categories, actions.queuedPaused);

  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    clearActionError();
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
  }, [refetch, clearActionError]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    state,
    gig,
    notice: staleNoticeOf(snapshot),
    view,
    pendingAction: actions.pendingAction,
    actionError: actions.actionError,
    refreshing,
    refresh,
    retry,
    run: actions.run,
    backOut: actions.backOut,
    clearActionError,
    emailContact: actions.emailContact,
  };
}
