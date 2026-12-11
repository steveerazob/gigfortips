import { PrimaryButton } from "@/components/PrimaryButton";
import { useAppLockStore } from "@/presentation/lock/appLockStore";
import { useScanViewModel } from "@/presentation/viewmodels/useScanViewModel";
import { brand, colors, fonts, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { CameraView, type BarcodeScanningResult } from "expo-camera";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const VIEWFINDER = 240;
const CLOSE_HIT_SLOP = 12;

export default function ScanScreen() {
  const vm = useScanViewModel();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const locked = useAppLockStore((s) => s.locked);

  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  const close = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [router]);

  const onScanned = useCallback(
    (result: BarcodeScanningResult) => {
      const gigId = vm.handleScan(result.data);
      if (gigId)
        router.replace({ pathname: "/gig/[id]", params: { id: gigId } });
    },
    [vm.handleScan, router],
  );

  const cameraOn =
    vm.access === "granted" && focused && vm.appActive && !locked;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      {vm.access === "granted" ? (
        <>
          {cameraOn ? (
            <CameraView
              style={styles.fill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={vm.message ? undefined : onScanned}
            />
          ) : null}

          <View style={[styles.fill, styles.overlay]} pointerEvents="none">
            <View style={styles.viewfinder} />
            <Text style={styles.hint}>Point at a GigForTips QR code</Text>
            {vm.message ? (
              <View style={styles.messagePill} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle" size={16} color={brand.navy} />
                <Text style={styles.messageText}>{vm.message}</Text>
              </View>
            ) : null}
          </View>
        </>
      ) : vm.access === "checking" ? (
        <View style={[styles.fill, styles.center]}>
          <ActivityIndicator color={colors.surface} />
        </View>
      ) : (
        <PermissionExplainer
          access={vm.access}
          onAllow={() => void vm.allowCamera()}
          onClose={close}
        />
      )}

      <Pressable
        onPress={close}
        hitSlop={CLOSE_HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel="Close scanner"
        style={[
          styles.closeButton,
          { top: insets.top + spacing.md, left: insets.left + spacing.lg },
        ]}
      >
        <Ionicons name="close" size={24} color={colors.surface} />
      </Pressable>
    </View>
  );
}

function PermissionExplainer({
  access,
  onAllow,
  onClose,
}: {
  access: "ask" | "settings";
  onAllow: () => void;
  onClose: () => void;
}) {
  return (
    <View style={[styles.fill, styles.center, styles.explainer]}>
      <View style={styles.iconCircle}>
        <Ionicons name="camera-outline" size={40} color={brand.goldBright} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        Scan a gig's QR code
      </Text>
      <Text style={styles.body}>
        GigForTips uses your camera only to read QR codes. Nothing is recorded
        or saved.
      </Text>
      {access === "settings" ? (
        <Text style={styles.body}>
          Camera access is off. Turn it on in your phone's settings.
        </Text>
      ) : null}
      <View style={styles.actions}>
        <PrimaryButton
          title={access === "settings" ? "Open settings" : "Allow camera"}
          variant="gold"
          trailingIcon={access === "settings" ? "settings-outline" : "camera"}
          onPress={onAllow}
        />
        <Pressable
          onPress={onClose}
          hitSlop={12}
          accessibilityRole="button"
          style={styles.notNow}
        >
          <Text style={styles.notNowText}>Not now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: brand.navy,
  },
  fill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xl,
  },
  viewfinder: {
    width: VIEWFINDER,
    height: VIEWFINDER,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: brand.goldBright,
  },
  hint: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.surface,
    textAlign: "center",
    paddingHorizontal: spacing.xl,
  },
  messagePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: brand.goldBright,
  },
  messageText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: brand.navy,
  },
  closeButton: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },
  explainer: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.surface,
    textAlign: "center",
  },
  body: {
    ...typography.body,
    color: brand.softWhite,
    textAlign: "center",
    maxWidth: 420,
  },
  actions: {
    width: "100%",
    maxWidth: 420,
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  notNow: {
    alignSelf: "center",
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  notNowText: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.surface,
    textDecorationLine: "underline",
  },
});
