import { container } from "@/composition/container";
import type {
    CancelReason,
    Gig,
    GigAction,
    ReleaseReason,
} from "@/domain/entities/Gig";
import type { GigError } from "@/domain/errors/GigError";
import { useCelebrationStore } from "@/presentation/celebration/celebrationStore";
import { gigKeys } from "@/presentation/query/gigQueries";
import { gigMutationKeys } from "@/presentation/query/mutationDefaults";
import { getDomainError, unwrap } from "@/presentation/query/resultError";
import { rateGig } from "@/presentation/rating/rateGig";
import { useToastStore } from "@/presentation/toast/toastStore";
import { firstName } from "@/ui/format";
import {
    type QueryClient,
    useMutation,
    useMutationState,
    useQueryClient,
} from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useCallback, useRef, useState } from "react";
import { Linking } from "react-native";
import type { BackOutOutcome, BackOutRequest } from "./backOutCopy";
import {
    actionMessage,
    changedMessage,
    deviceAuthMessage,
    DONE_MESSAGE,
    type OnlineAction,
} from "./gigDetailCopy";

type OnlineRequest =
  | { action: "accept" }
  | { action: "cancel"; reason?: CancelReason }
  | { action: "release"; reason: ReleaseReason };

export type ActionRequest = OnlineRequest | { action: "complete" };
type SetError = (message: string | null) => void;

function notify(type: Haptics.NotificationFeedbackType): void {
  void Haptics.notificationAsync(type);
}

function invalidateGigLists(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: gigKeys.feeds() });
  void queryClient.invalidateQueries({ queryKey: gigKeys.mines() });
}

async function openEmail(gig: Gig): Promise<boolean> {
  const contact = gig.contact;
  if (!contact) return false;
  const subject = encodeURIComponent(`GigForTips: ${gig.title}`);
  try {
    await Linking.openURL(`mailto:${contact.email}?subject=${subject}`);
    return true;
  } catch {
    return false;
  }
}

function useEmailAbout() {
  const showToast = useToastStore((s) => s.show);
  return useCallback(
    async (target: Gig) => {
      if (!(await openEmail(target)) && target.contact) {
        showToast(`No email app found. Write to ${target.contact.email}`);
      }
    },
    [showToast],
  );
}

function sendOnline(id: string, request: OnlineRequest) {
  switch (request.action) {
    case "accept":
      return container.gigs.acceptGig(id);
    case "cancel":
      return container.gigs.cancelGig(id, request.reason);
    case "release":
      return container.gigs.releaseGig(id, request.reason);
  }
}

function acceptedMoment(gig: Gig, emailAbout: (gig: Gig) => Promise<void>) {
  return {
    kind: "accepted" as const,
    gig,
    action: gig.contact
      ? {
          label: `Email ${firstName(gig.ownerName)}`,
          run: () => void emailAbout(gig),
        }
      : undefined,
  };
}

function useOnlineAction(
  id: string,
  setActionError: SetError,
  emailAbout: (gig: Gig) => Promise<void>,
) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.show);
  const celebrate = useCelebrationStore((s) => s.celebrate);

  const mutation = useMutation({
    networkMode: "always",
    mutationFn: async (request: OnlineRequest) =>
      unwrap(await sendOnline(id, request)),
    onSuccess: (gig, { action }) => {
      queryClient.setQueryData(gigKeys.detail(gig.id), gig);
      invalidateGigLists(queryClient);
      notify(Haptics.NotificationFeedbackType.Success);
      if (action === "accept") celebrate(acceptedMoment(gig, emailAbout));
      else showToast(DONE_MESSAGE[action]);
    },
  });

  const reportFailure = (
    action: OnlineAction,
    error: unknown,
  ): BackOutOutcome => {
    const gigError = getDomainError<GigError>(error) ?? {
      kind: "unexpected" as const,
    };
    const changed = changedMessage(action, gigError);
    if (changed) {
      void queryClient.invalidateQueries({ queryKey: gigKeys.detail(id) });
      invalidateGigLists(queryClient);
      notify(Haptics.NotificationFeedbackType.Warning);
      showToast(changed);
      return "changed";
    }
    notify(Haptics.NotificationFeedbackType.Error);
    setActionError(actionMessage(action, gigError));
    return "failed";
  };

  const runOnline = async (request: OnlineRequest): Promise<BackOutOutcome> => {
    if (mutation.isPending) return "failed";
    setActionError(null);
    try {
      await mutation.mutateAsync(request);
      return "done";
    } catch (error) {
      return reportFailure(request.action, error);
    }
  };

  const pending: OnlineAction | null = mutation.isPending
    ? (mutation.variables?.action ?? null)
    : null;

  return { runOnline, pending };
}

const COMPLETE_PROMPT = "Mark this gig as done";

function useQueuedComplete(id: string) {
  const queued = useMutationState({
    filters: { mutationKey: gigMutationKeys.complete, status: "pending" },
    select: (mutation) => ({
      gigId: mutation.state.variables as string,
      paused: mutation.state.isPaused,
    }),
  });
  return queued.find((entry) => entry.gigId === id) ?? null;
}

function hideToast(): void {
  const { toast, hide } = useToastStore.getState();
  if (toast) hide(toast.id);
}

function ratingPromptFor(gig: Gig, queryClient: QueryClient) {
  if (!gig.allowedActions.includes("rate")) return undefined;
  return {
    rateeName: firstName(gig.workerName ?? "the student"),
    onRate: async (stars: number) =>
      (await rateGig(queryClient, gig, stars)).ok,
  };
}

function useMarkAsDone(id: string, setActionError: SetError) {
  const queryClient = useQueryClient();
  const celebrate = useCelebrationStore((s) => s.celebrate);
  const queued = useQueuedComplete(id);

  const complete = useMutation<Gig, Error, string>({
    mutationKey: gigMutationKeys.complete,
  });

  const confirmingRef = useRef(false);

  const confirmOwner = async (): Promise<boolean> => {
    confirmingRef.current = true;
    try {
      const check =
        await container.device.confirmSensitiveAction(COMPLETE_PROMPT);
      if (check.ok) return true;
      const message = deviceAuthMessage(check.error);
      if (message) {
        notify(Haptics.NotificationFeedbackType.Error);
        setActionError(message);
      }
      return false;
    } finally {
      confirmingRef.current = false;
    }
  };

  const celebrateCompleted = (gig: Gig) => {
    hideToast();
    celebrate({
      kind: "completed",
      gig,
      rating: ratingPromptFor(gig, queryClient),
    });
  };

  const runComplete = async (): Promise<boolean> => {
    if (queued || confirmingRef.current) return false;
    setActionError(null);
    if (!(await confirmOwner())) return false;
    complete.mutate(id, { onSuccess: celebrateCompleted });
    return true;
  };

  return { runComplete, queued };
}

export function useGigDetailActions(id: string, gig: Gig | null) {
  const [actionError, setActionError] = useState<string | null>(null);
  const emailAbout = useEmailAbout();
  const { runOnline, pending } = useOnlineAction(
    id,
    setActionError,
    emailAbout,
  );
  const { runComplete, queued } = useMarkAsDone(id, setActionError);

  const run = useCallback(
    async (request: ActionRequest): Promise<boolean> =>
      request.action === "complete"
        ? runComplete()
        : (await runOnline(request)) === "done",
    [runComplete, runOnline],
  );

  const backOut = useCallback(
    (request: BackOutRequest): Promise<BackOutOutcome> => runOnline(request),
    [runOnline],
  );

  const emailContact = useCallback(async () => {
    if (gig) await emailAbout(gig);
  }, [gig, emailAbout]);

  const clearActionError = useCallback(() => setActionError(null), []);

  const pendingAction: GigAction | null =
    pending ?? (queued && !queued.paused ? "complete" : null);

  return {
    run,
    backOut,
    emailContact,
    pendingAction,
    actionError,
    clearActionError,
    queuedPaused: queued?.paused ?? false,
  };
}
