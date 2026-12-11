import { AnimatedSplash } from "@/components/AnimatedSplash";
import { InAppBanner } from "@/components/feedback/InAppBanner";
import { SuccessSheet } from "@/components/feedback/SuccessSheet";
import { LockScreen } from "@/components/LockScreen";
import { Toast } from "@/components/Toast";
import {
    startCachePersistence,
    wipeCachePersistence,
} from "@/composition/cachePersistence";
import { container } from "@/composition/container";
import { useAppLockStore } from "@/presentation/lock/appLockStore";
import { useAppLock } from "@/presentation/lock/useAppLock";
import {
    connectOnlineManager,
    useAppStateFocus,
} from "@/presentation/query/nativeEvents";
import { queryClient } from "@/presentation/query/queryClient";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { useAcceptedWatcher } from "@/presentation/sync/useAcceptedWatcher";
import { useOutboxSync } from "@/presentation/sync/useOutboxSync";
import {
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import {
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_600SemiBold_Italic,
} from "@expo-google-fonts/playfair-display";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";

SplashScreen.preventAutoHideAsync();
connectOnlineManager();

async function wipeLocalUserData(): Promise<void> {
  queryClient.clear();
  await container.outbox.clear();
  await wipeCachePersistence();
  await container.device.clearAppLock();
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <RootContent />
    </QueryClientProvider>
  );
}

function RootContent() {
  const status = useSessionStore((s) => s.session.status);
  const userId = useSessionStore((s) =>
    s.session.status === "signedIn" ? s.session.user.id : null,
  );
  const restore = useSessionStore((s) => s.restore);
  const watchExpiry = useSessionStore((s) => s.watchExpiry);

  useAppStateFocus();
  useOutboxSync(status === "signedIn");
  useAcceptedWatcher(status === "signedIn");

  const lockReady = useAppLock(status, userId);
  const locked = useAppLockStore((s) => s.locked);

  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_600SemiBold_Italic,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  const fontsReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    const stopWatching = watchExpiry();
    restore();
    return stopWatching;
  }, [restore, watchExpiry]);

  useEffect(() => {
    if (!userId) return;
    return startCachePersistence(queryClient, userId);
  }, [userId]);

  useEffect(() => {
    if (status === "signedOut") void wipeLocalUserData();
  }, [status]);

  const appReady = fontsReady && status !== "checking" && lockReady;
  useEffect(() => {
    if (appReady) SplashScreen.hideAsync();
  }, [appReady]);

  const [splashDone, setSplashDone] = useState(false);
  const endSplash = useCallback(() => setSplashDone(true), []);

  if (!fontsReady) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === "signedIn"}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="gig/[id]" />
          <Stack.Screen
            name="post"
            options={{ presentation: "modal", animation: "slide_from_bottom" }}
          />
          <Stack.Screen
            name="scan"
            options={{
              presentation: "fullScreenModal",
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="share/[id]"
            options={{ presentation: "modal", animation: "slide_from_bottom" }}
          />
          <Stack.Screen name="user/[id]" />
          <Stack.Screen
            name="edit-profile"
            options={{ presentation: "modal", animation: "slide_from_bottom" }}
          />
        </Stack.Protected>
        <Stack.Protected
          guard={status === "signedOut" || status === "checking"}
        >
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={status === "unavailable"}>
          <Stack.Screen name="unavailable" />
        </Stack.Protected>
      </Stack>

      <Toast />
      {status === "signedIn" ? (
        <>
          <InAppBanner />
          <SuccessSheet />
        </>
      ) : null}

      {locked && status === "signedIn" ? <LockScreen /> : null}

      {splashDone ? null : (
        <AnimatedSplash start={appReady} onDone={endSplash} />
      )}
    </>
  );
}
