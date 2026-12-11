import type { Gig } from "@/domain/entities/Gig";
import { useCallback, useState } from "react";
import { backOutCopyOf, type BackOutCopy } from "./backOutCopy";

export function useBackOutSheet(
  gig: Gig | null,
  clearActionError: () => void,
  onDone: () => void,
) {
  const [copy, setCopy] = useState<BackOutCopy | null>(null);

  const open = useCallback(() => {
    if (!gig) return;
    clearActionError();
    setCopy(backOutCopyOf(gig, Date.now()));
  }, [gig, clearActionError]);

  const close = useCallback(
    (done: boolean) => {
      setCopy(null);
      clearActionError();
      if (done) onDone();
    },
    [clearActionError, onDone],
  );

  return { copy, open, close };
}
