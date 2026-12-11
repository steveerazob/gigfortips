import { GIG_CARD_HEIGHT } from "@/components/GigCard";
import { SkeletonPulse } from "@/components/SkeletonPulse";
import { colors, radius, shadows, spacing } from "@/ui/theme";
import { StyleSheet, View } from "react-native";

export function GigCardSkeleton() {
  return (
    <SkeletonPulse style={styles.card}>
      <View style={styles.top}>
        <View style={styles.tile} />
        <View style={styles.heading}>
          <View style={[styles.line, styles.lineLong]} />
          <View style={[styles.line, styles.lineMedium]} />
          <View style={[styles.line, styles.lineShort]} />
        </View>
      </View>
      <View style={styles.bottom}>
        <View style={styles.avatar} />
        <View style={[styles.line, styles.price]} />
      </View>
    </SkeletonPulse>
  );
}

const styles = StyleSheet.create({
  card: {
    height: GIG_CARD_HEIGHT,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    justifyContent: "space-between",
    ...shadows.card,
  },
  top: { flexDirection: "row", gap: spacing.md },
  tile: {
    width: 52,
    height: 52,
    borderRadius: radius.button,
    backgroundColor: colors.skeleton,
  },
  heading: { flex: 1, gap: spacing.sm, paddingTop: spacing.xs },
  line: { height: 12, borderRadius: 6, backgroundColor: colors.skeleton },
  lineLong: { width: "90%" },
  lineMedium: { width: "60%" },
  lineShort: { width: "35%" },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.skeleton,
  },
  price: { width: 64, height: 16 },
});
