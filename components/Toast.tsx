import { useToastStore } from "@/presentation/toast/toastStore";
import { brand, fonts, motion, radius, shadows, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const VISIBLE_MS = 2500;
const TAB_BAR_CLEARANCE = 72;

export function Toast() {
  const toast = useToastStore((s) => s.toast);
  const hide = useToastStore((s) => s.hide);
  const insets = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!toast) return;
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion.normal,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: motion.normal,
        useNativeDriver: true,
      }).start(() => hide(toast.id));
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, opacity, hide]);

  if (!toast) return null;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.toast,
        { opacity, bottom: insets.bottom + TAB_BAR_CLEARANCE },
      ]}
    >
      <Ionicons
        name={
          toast.tone === "success" ? "checkmark-circle" : "information-circle"
        }
        size={20}
        color={brand.goldBright}
      />
      <Text style={styles.text}>{toast.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: spacing.xl,
    right: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    backgroundColor: brand.navyDeep,
    ...shadows.card,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: brand.ivory,
    flexShrink: 1,
  },
});
