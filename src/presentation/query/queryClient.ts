import { QueryClient } from "@tanstack/react-query";
import { registerMutationDefaults } from "./mutationDefaults";
import { getErrorKind } from "./resultError";

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 10_000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const RECOVERY_PROBE_MS = 20_000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,

      gcTime: ONE_DAY_MS,

      retry: (failureCount, error) =>
        failureCount < MAX_RETRIES && getErrorKind(error) === "unavailable",

      retryDelay: (attempt) =>
        Math.random() * Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt),

      refetchInterval: (query) =>
        getErrorKind(query.state.error) === "unavailable"
          ? RECOVERY_PROBE_MS
          : false,
    },
    mutations: {
      retry: false,
    },
  },
});

registerMutationDefaults(queryClient);
