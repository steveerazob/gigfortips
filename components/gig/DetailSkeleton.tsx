import { SkeletonPulse } from "@/components/SkeletonPulse";
import { colors, spacing } from "@/ui/theme";
import { StyleSheet, View } from "react-native";

// Esqueleto con la MISMA forma que el detalle: al llegar los datos, nada salta.
// Casi nunca se ve: el feed hace prefetch al presionar la tarjeta.
export function DetailSkeleton() {
  return (
    <View accessible accessibilityLabel="Loading gig">
      <SkeletonPulse style={styles.details}>
        <View style={styles.hero}>
          <View style={[styles.bone, { width: 140, height: 12 }]} />
          <View style={[styles.bone, { width: "90%", height: 28 }]} />
          <View style={[styles.bone, { width: "60%", height: 28 }]} />
          <View style={[styles.bone, { width: 110, height: 32 }]} />
        </View>
        <View style={styles.divider} />
        <View style={[styles.bone, { width: "100%", height: 64 }]} />
      </SkeletonPulse>
    </View>
  );
}

const styles = StyleSheet.create({
  details: {
    gap: spacing.xl,
  },
  hero: {
    gap: spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  bone: {
    backgroundColor: colors.skeleton,
    borderRadius: 8,
  },
});
