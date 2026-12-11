import { container } from "@/composition/container";
import type { GigDraft } from "@/domain/rules/gigRules";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { EMPTY_DRAFT, isBlank } from "./postGigForm";

const AUTOSAVE_DELAY_MS = 500;

export function useDraftAutosave(userId: string | null) {
  const [draft, setDraftState] = useState<GigDraft>(EMPTY_DRAFT);
  const [restored, setRestored] = useState(false);
  const [saved, setSaved] = useState(false);

  const draftRef = useRef<GigDraft>(EMPTY_DRAFT);
  const loadedRef = useRef(false);
  const userIdRef = useRef(userId);
  userIdRef.current = userId;

  const setDraft = useCallback((next: GigDraft) => {
    draftRef.current = next;
    setDraftState(next);
  }, []);

  const currentDraft = useCallback(() => draftRef.current, []);

  const flushDraft = useCallback(async () => {
    const id = userIdRef.current;
    if (!loadedRef.current || !id) return;
    const current = draftRef.current;
    if (isBlank(current)) {
      await container.drafts.clear();
      return;
    }
    await container.drafts.save(id, current);
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void container.drafts.load(userId).then((stored) => {
      if (cancelled) return;
      if (stored && !isBlank(stored) && isBlank(draftRef.current)) {
        setDraft(stored);
        setRestored(true);
        setSaved(true);
      }
      loadedRef.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, [userId, setDraft]);

  useEffect(() => {
    if (!loadedRef.current) return;
    const timer = setTimeout(() => {
      void flushDraft().then(() => setSaved(!isBlank(draftRef.current)));
    }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer); // lifecycle disposal
  }, [draft, flushDraft]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next !== "active") void flushDraft();
    });
    return () => subscription.remove();
  }, [flushDraft]);

  useEffect(
    () => () => {
      void flushDraft();
    },
    [flushDraft],
  );

  const markEdited = useCallback(() => setSaved(false), []);

  const startOver = useCallback(() => {
    setDraft(EMPTY_DRAFT);
    setRestored(false);
    setSaved(false);
    void container.drafts.clear();
  }, [setDraft]);

  return {
    draft,
    currentDraft,
    setDraft,
    restored,
    draftSaved: saved && !isBlank(draft),
    markEdited,
    startOver,
  };
}
