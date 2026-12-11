import { container } from "@/composition/container";
import { syncOutbox } from "@/composition/outboxSync";
import type { GigCategory } from "@/domain/entities/Gig";
import { GIG_LIMITS } from "@/domain/rules/gigRules";
import { categoriesQuery, outboxKeys } from "@/presentation/query/gigQueries";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { useToastStore } from "@/presentation/toast/toastStore";
import { useMyAvatar } from "@/presentation/viewmodels/useMyAvatar";
import { useTipSuggestion } from "@/presentation/viewmodels/useTipSuggestion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import { useCallback, useMemo, useRef, useState } from "react";
import {
    WAITING_MESSAGE,
    previewCategoryLabelOf,
    previewGigOf,
    priceViewOf,
    steppedDollars,
    toFieldErrors,
    type DraftField,
    type FieldErrors,
} from "./postGigForm";
import { useDraftAutosave } from "./useDraftAutosave";

const NO_CATEGORIES: GigCategory[] = [];

export function usePostGigViewModel() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((s) => s.show);
  const user = useSessionStore((s) =>
    s.session.status === "signedIn" ? s.session.user : null,
  );
  const userId = user?.id ?? null;
  const userName = user?.displayName ?? "You";
  const userAvatar = useMyAvatar();

  const {
    draft,
    currentDraft,
    setDraft,
    restored,
    draftSaved,
    markEdited,
    startOver,
  } = useDraftAutosave(userId);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [openedAt] = useState(() => new Date().toISOString());

  const inFlight = useRef(false);

  const idempotencyKey = useRef<string | null>(null);

  const categories = useQuery(categoriesQuery()).data ?? NO_CATEGORIES;

  const update = useCallback(
    (field: DraftField, value: string) => {
      setDraft({ ...currentDraft(), [field]: value });
      setFieldErrors(({ [field]: _removed, ...rest }) => rest);
      setFormError(null);
      markEdited();
      idempotencyKey.current = null;
    },
    [setDraft, currentDraft, markEdited],
  );

  const setTitle = useCallback(
    (value: string) => update("title", value),
    [update],
  );
  const setDescription = useCallback(
    (value: string) => update("description", value),
    [update],
  );
  const setPrice = useCallback(
    (value: string) => update("price", value),
    [update],
  );

  const setCategory = useCallback(
    (id: string | null) => update("category", id ?? ""),
    [update],
  );

  const choosePrice = useCallback(
    (dollars: number) => {
      void Haptics.selectionAsync();
      update("price", String(dollars));
    },
    [update],
  );

  const discardDraft = useCallback(() => {
    void Haptics.selectionAsync();
    setFieldErrors({});
    setFormError(null);
    idempotencyKey.current = null;
    startOver();
  }, [startOver]);

  const price = priceViewOf(draft.price);
  const { currentDollars } = price;

  const stepPrice = useCallback(
    (delta: 1 | -1) => {
      void Haptics.selectionAsync();
      update("price", String(steppedDollars(currentDollars, delta)));
    },
    [currentDollars, update],
  );

  const submit = useCallback(async (): Promise<boolean> => {
    if (inFlight.current) return false; // doble toque
    inFlight.current = true;
    setSubmitting(true);
    setFormError(null);

    if (!idempotencyKey.current) idempotencyKey.current = Crypto.randomUUID();

    try {
      const queued = await container.outbox.queueGig(
        currentDraft(),
        idempotencyKey.current,
      );

      if (!queued.ok) {
        if (queued.error.kind === "invalid_input") {
          setFieldErrors(toFieldErrors(queued.error.issues));
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Warning,
          );
        } else {
          setFormError(
            "We couldn't save your gig on this phone. Please try again.",
          );
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Error,
          );
        }
        return false;
      }

      idempotencyKey.current = null;
      startOver();
      void queryClient.invalidateQueries({ queryKey: outboxKeys.all });

      void syncOutbox().then((result) => {
        const message = result.stoppedBy
          ? WAITING_MESSAGE[result.stoppedBy]
          : null;
        if (message) {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          showToast(message);
        }
      });
      return true;
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }, [currentDraft, startOver, queryClient, showToast]);

  const { priceCents } = price;
  const previewGig = useMemo(
    () =>
      previewGigOf(
        draft,
        priceCents,
        { id: userId, name: userName, avatar: userAvatar },
        openedAt,
      ),
    [draft, priceCents, openedAt, userId, userName, userAvatar],
  );

  const tip = useTipSuggestion({
    categoryId: draft.category,
    categories,
    priceCents,
    onUsePrice: choosePrice,
  });

  const previewCategoryLabel = previewCategoryLabelOf(
    draft.category,
    categories,
  );

  return {
    draft,
    fieldErrors,
    formError,
    submitting,
    categories,
    restored,
    draftSaved,
    priceCents,
    priceValid: price.priceValid,
    amountLabel: price.amountLabel,
    canDecrease: price.canDecrease,
    canIncrease: price.canIncrease,
    titleCount: `${draft.title.length}/${GIG_LIMITS.titleMax}`,
    descriptionCount: `${draft.description.length}/${GIG_LIMITS.descriptionMax}`,
    submitLabel: price.submitLabel,
    previewGig,
    previewCategoryLabel,
    tipSuggestion: tip.suggestion,
    applySuggestedTip: tip.apply,
    setTitle,
    setDescription,
    setPrice,
    setCategory,
    choosePrice,
    stepPrice,
    discardDraft,
    submit,
  };
}
