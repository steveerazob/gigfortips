import { PressableScale } from "@/components/PressableScale";
import { useBannerStore } from "@/presentation/notifications/bannerStore";
import { brand, colors, fonts, motion, radius, shadows, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const VISIBLE_MS = 5000; // más que un toast: es algo que quizá quieras abrir
const ENTER_OFFSET = -24;

// Aviso arriba, como una notificación, pero DENTRO de la app. Tocarlo abre el
// gig. Desaparece solo. Es una capa del layout raíz, no una pantalla.
export function InAppBanner() {
  const banner = useBannerStore((s) => s.banner);
  const hide = useBannerStore((s) => s.hide);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!banner) return;
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.normal,
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => {
      Animated.timing(progress, {
        toValue: 0,
        duration: motion.normal,
        useNativeDriver: true,
      }).start(() => hide(banner.id));
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [banner, progress, hide]);

  if (!banner) return null;

  function open() {
    if (!banner) return;
    hide(banner.id);
    router.push({ pathname: "/gig/[id]", params: { id: banner.gigId } });
  }

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [ENTER_OFFSET, 0],
  });

  return (
    <Animated.View
      style={[
        styles.slot,
        { top: insets.top + spacing.sm, opacity: progress, transform: [{ translateY }] },
      ]}
      pointerEvents="box-none"
    >
      <PressableScale
        onPress={open}
        haptic="tap"
        accessibilityRole="button"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${banner.title}. ${banner.body}. Open gig`}
        style={styles.card}
      >
        <View style={styles.icon}>
          <Ionicons name="hand-right-outline" size={18} color={brand.goldInk} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={1}>
            {banner.title}
          </Text>
          <Text style={styles.body} numberOfLines={1}>
            {banner.body}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.float,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accentSoft,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.text,
  },
  body: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
});
