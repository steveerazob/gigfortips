import { COMPACT_BAR_HEIGHT } from "@/components/home/homeLayout";
import { RoundButton } from "@/components/home/RoundButton";
import { colors, fonts, shadows, spacing, typography } from "@/ui/theme";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text } from "react-native";

type Props = {
  visible: boolean;
  topInset: number;
  title: string;
  count: string | null;
  onPressTitle: () => void;
  onScan: () => void;
};

// Barra compacta: aparece al bajar, cuando el título de la lista se esconde
// bajo la barra de estado. Tocar el título vuelve arriba.
export function CompactBar({
  visible,
  topInset,
  title,
  count,
  onPressTitle,
  onScan,
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  // Fundido corto (microinteracción, Kaur cap. 7). Native driver: la
  // animación no pasa por JavaScript.
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  return (
    <Animated.View
      pointerEvents={visible ? "auto" : "none"}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
      style={[
        styles.compactBar,
        {
          paddingTop: topInset,
          height: topInset + COMPACT_BAR_HEIGHT,
          opacity,
        },
      ]}
    >
      <Pressable
        onPress={onPressTitle}
        accessibilityRole="button"
        accessibilityLabel={`${title}. Scroll to top`}
        style={styles.compactTitleButton}
      >
        <Text style={styles.compactTitle}>{title}</Text>
        {count ? <Text style={styles.sectionCount}>{count}</Text> : null}
      </Pressable>
      <RoundButton
        icon="scan-outline"
        label="Scan a gig's QR code"
        onPress={onScan}
        small
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sectionCount: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
  // ---- Barra compacta ----
  compactBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    ...shadows.card,
  },
  compactTitleButton: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.sm,
    minHeight: 44,
    paddingVertical: spacing.sm,
  },
  compactTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
  },
});
