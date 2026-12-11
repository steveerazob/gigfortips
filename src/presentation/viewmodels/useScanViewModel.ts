import { parseGigLink } from "@/domain/entities/GigLink";
import { useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking } from "react-native";

const MESSAGE_MS = 2500;

export type CameraAccess = "checking" | "granted" | "ask" | "settings";

export function useScanViewModel() {
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [message, setMessage] = useState<string | null>(null);
  const [appActive, setAppActive] = useState(
    AppState.currentState === "active",
  );

  const lockedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const access: CameraAccess = !permission
    ? "checking"
    : permission.granted
      ? "granted"
      : permission.canAskAgain
        ? "ask"
        : "settings";

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      setAppActive(next === "active");
      if (next === "active") void getPermission();
    });
    return () => subscription.remove();
  }, [getPermission]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const allowCamera = useCallback(async () => {
    if (access === "settings") {
      await Linking.openSettings();
      return;
    }
    await requestPermission();
  }, [access, requestPermission]);

  const handleScan = useCallback((data: string): string | null => {
    if (lockedRef.current) return null;
    lockedRef.current = true;

    const gigId = parseGigLink(data);
    if (gigId) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return gigId;
    }

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setMessage("This QR isn't a GigForTips gig.");
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      lockedRef.current = false;
      setMessage(null);
    }, MESSAGE_MS);
    return null;
  }, []);

  return { access, appActive, message, allowCamera, handleScan };
}
