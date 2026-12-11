import { container } from "@/composition/container";
import type { DeviceAuthError } from "@/domain/errors/DeviceAuthError";
import { useAppLockStore } from "@/presentation/lock/appLockStore";
import { useSessionStore } from "@/presentation/session/sessionStore";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";

const UNLOCK_PROMPT = "Unlock GigForTips";

function unlockMessage(error: DeviceAuthError): string | null {
  switch (error.kind) {
    case "cancelled":
      return null;
    case "locked_out":
      return "Too many tries. Unlock your phone first, then try again.";
    case "failed":
      return "We couldn't confirm it's you. Try again.";
    default:
      return "Your phone couldn't check it's you right now. Try again.";
  }
}

export function useLockScreenViewModel() {
  const [unlocking, setUnlocking] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);

  const unlock = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setUnlocking(true);
    setError(null);
    try {
      const result =
        await container.device.confirmSensitiveAction(UNLOCK_PROMPT);
      if (result.ok) {
        useAppLockStore.getState().unlock();
        return;
      }
      const message = unlockMessage(result.error);
      if (message) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError(message);
      }
    } finally {
      busyRef.current = false;
      setUnlocking(false);
    }
  }, []);

  useEffect(() => {
    void unlock();
  }, [unlock]);

  const signOut = useCallback(async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await useSessionStore.getState().signOut();
    } finally {
      setSigningOut(false);
    }
  }, [signingOut]);

  return { unlocking, signingOut, error, unlock, signOut };
}
