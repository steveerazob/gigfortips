import { container } from "@/composition/container";
import type { Session } from "@/presentation/session/sessionStore";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { useAppLockStore } from "./appLockStore";

const LOCK_AFTER_MS = 60_000;

export function useAppLock(
  status: Session["status"],
  userId: string | null,
): boolean {
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  const arrivedFromRestore = useRef(true);
  useEffect(() => {
    if (status === "signedOut") arrivedFromRestore.current = false;
  }, [status]);

  useEffect(() => {
    if (!userId) {
      useAppLockStore.getState().reset();
      return;
    }
    let cancelled = false;
    void container.device.isAppLockEnabled(userId).then((enabled) => {
      if (cancelled) return;
      useAppLockStore
        .getState()
        .load(enabled, enabled && arrivedFromRestore.current);
      setLoadedFor(userId);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let backgroundAt: number | null = null;

    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "background") {
        backgroundAt = Date.now();
      } else if (next === "active") {
        const away = backgroundAt === null ? 0 : Date.now() - backgroundAt;
        backgroundAt = null;
        if (away >= LOCK_AFTER_MS) useAppLockStore.getState().lock();
      }
    });

    return () => subscription.remove();
  }, [userId]);

  return userId === null || loadedFor === userId;
}
