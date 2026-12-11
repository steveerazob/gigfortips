import type { GigSummary } from "@/domain/entities/GigSummary";
import { getErrorKind } from "@/presentation/query/resultError";
import { formatMoney } from "@/ui/format";

export type StatsState = "loading" | "ready" | "unavailable";

export type Stat = {
  id: "earned" | "done" | "posted";
  label: string;
  value: string;
  count: number;
};

export type ActivityRow = {
  id: "working" | "awaiting" | "open";
  label: string;
  count: number;
  highlight: boolean;
};

export type SummaryQuery = {
  data: GigSummary | undefined;
  error: unknown;
  status: "pending" | "error" | "success";
  fetchStatus: "fetching" | "paused" | "idle";
  isRefetchError: boolean;
};

export type SummaryView = {
  statsState: StatsState;
  notice: string | null;
  stats: Stat[] | null;
  activity: ActivityRow[] | null;
};

function statsOf(data: GigSummary): Stat[] {
  const posted =
    data.posted.open +
    data.posted.accepted +
    data.posted.completed +
    data.posted.cancelled;
  return [
    {
      id: "earned",
      label: "Earned",
      value: formatMoney(data.earnedCents),
      count: Math.floor(data.earnedCents / 100),
    },
    {
      id: "done",
      label: "Gigs done",
      value: String(data.working.completed),
      count: data.working.completed,
    },
    { id: "posted", label: "Posted", value: String(posted), count: posted },
  ];
}

function activityOf(data: GigSummary): ActivityRow[] {
  return [
    {
      id: "working",
      label: "Gigs you're working on",
      count: data.working.accepted,
      highlight: false,
    },
    {
      id: "awaiting",
      label: "Waiting for you to mark as done",
      count: data.posted.accepted,
      highlight: data.posted.accepted > 0,
    },
    {
      id: "open",
      label: "Your open gigs",
      count: data.posted.open,
      highlight: false,
    },
  ];
}

export function summaryViewOf(query: SummaryQuery): SummaryView {
  const errorKind = getErrorKind(query.error);
  const isOffline = query.fetchStatus === "paused" || errorKind === "offline";
  const { data } = query;

  if (!data) {
    return {
      statsState:
        query.status === "pending" && !isOffline ? "loading" : "unavailable",
      notice: null,
      stats: null,
      activity: null,
    };
  }

  let notice: string | null = null;
  if (isOffline) notice = "You're offline · your stats may be out of date";
  else if (query.isRefetchError) {
    notice = "Couldn't refresh. Showing the last update.";
  }
  return {
    statsState: "ready",
    notice,
    stats: statsOf(data),
    activity: activityOf(data),
  };
}

export function formatMemberSince(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `Member since ${date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })}`;
}
