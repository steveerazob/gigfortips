import { onOutboxSynced, syncOutbox } from "@/composition/outboxSync";
import { gigKeys, outboxKeys } from "@/presentation/query/gigQueries";
import { useToastStore } from "@/presentation/toast/toastStore";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { AppState } from "react-native";

const FIRST_RETRY_MS = 10_000;
const MAX_RETRY_MS = 60_000;

export function useOutboxSync(enabled: boolean) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    if (!enabled) return;

    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let retryDelay = FIRST_RETRY_MS;
    let blockedByServer = false;

    const run = () => {
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      void syncOutbox();
    };

    const stopListening = onOutboxSynced((result) => {
      void queryClient.invalidateQueries({ queryKey: outboxKeys.all });

      if (result.posted.length > 0) {
        for (const { gig } of result.posted) {
          queryClient.setQueryData(gigKeys.detail(gig.id), gig);
        }
        void queryClient.invalidateQueries({ queryKey: gigKeys.feeds() });
        void queryClient.invalidateQueries({ queryKey: gigKeys.mines() });
        void queryClient.invalidateQueries({ queryKey: gigKeys.summary() });
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
        showToast(
          result.posted.length === 1
            ? "Gig posted"
            : `${result.posted.length} gigs posted`,
        );
      }

      if (result.failed > 0) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        showToast("A gig couldn't be posted. Check My Gigs.");
      }

      blockedByServer =
        result.stoppedBy === "unavailable" ||
        result.stoppedBy === "too_many_requests";

      if (blockedByServer) {
        if (!retryTimer) {
          const wait = retryDelay / 2 + Math.random() * (retryDelay / 2);
          retryTimer = setTimeout(() => {
            retryTimer = null;
            void syncOutbox();
          }, wait);
          retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS);
        }
      } else if (result.stoppedBy === null) {
        retryDelay = FIRST_RETRY_MS; // todo salió: la próxima espera empieza de nuevo
      }
    });

    const stopWatchingCache = queryClient.getQueryCache().subscribe((event) => {
      if (
        blockedByServer &&
        event.type === "updated" &&
        event.action.type === "success"
      ) {
        blockedByServer = false;
        run();
      }
    });

    const stopOnline = onlineManager.subscribe((isOnline) => {
      if (isOnline) run();
    });

    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") run();
    });

    run();

    return () => {
      stopListening();
      stopWatchingCache();
      stopOnline();
      appState.remove();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [enabled, queryClient, showToast]);
}
