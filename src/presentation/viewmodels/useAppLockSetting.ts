import { container } from "@/composition/container";
import type { User } from "@/domain/entities/User";
import type { AppLockError } from "@/domain/errors/AppLockError";
import { useAppLockStore } from "@/presentation/lock/appLockStore";
import { useToastStore } from "@/presentation/toast/toastStore";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useState } from "react";

export type AppLockSetting = {
  enabled: boolean;
  available: boolean | null;
  busy: boolean;
  error: string | null;
};

function appLockMessage(error: AppLockError): string | null {
  switch (error.kind) {
    case "cancelled":
      return null;
    case "not_set_up":
      return "Set up a screen lock on your phone first.";
    case "locked_out":
      return "Too many tries. Unlock your phone first, then try again.";
    case "failed":
      return "We couldn't confirm it's you. Nothing changed.";
    case "storage_unavailable":
      return "Couldn't save this setting. Please try again.";
    default:
      return "Your phone couldn't check it's you right now. Try again.";
  }
}

export function useAppLockSetting(user: User | null) {
  const showToast = useToastStore((s) => s.show);
  const lockEnabled = useAppLockStore((s) => s.enabled);
  const [lockAvailable, setLockAvailable] = useState<boolean | null>(null);
  const [lockBusy, setLockBusy] = useState(false);
  const [lockError, setLockError] = useState<string | null>(null);

  const checkLockAvailability = useCallback(async () => {
    const level = await container.device.lockLevel();
    setLockAvailable(level !== "none");
  }, []);

  useEffect(() => {
    void checkLockAvailability();
  }, [checkLockAvailability]);

  const toggleAppLock = useCallback(
    async (next: boolean) => {
      if (!user || lockBusy) return;
      setLockBusy(true);
      setLockError(null);
      try {
        const result = await container.device.setAppLock(user.id, next);
        if (result.ok) {
          useAppLockStore.getState().setEnabled(next);
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success,
          );
          showToast(next ? "App lock is on" : "App lock is off");
          return;
        }
        const message = appLockMessage(result.error);
        if (message) {
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Error,
          );
          setLockError(message);
        }
      } finally {
        setLockBusy(false);
      }
    },
    [user, lockBusy, showToast],
  );

  const appLock: AppLockSetting = {
    enabled: lockEnabled,
    available: lockAvailable,
    busy: lockBusy,
    error: lockError,
  };

  return { appLock, toggleAppLock, checkLockAvailability };
}
