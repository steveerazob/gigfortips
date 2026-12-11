import { GIG_TILE_HEIGHT } from "@/components/GigCard";
import { SkeletonPulse } from "@/components/SkeletonPulse";
import { colors } from "@/ui/theme";
import { StyleSheet, View } from "react-native";

// Esqueleto con la MISMA forma que la tarjeta: al llegar los datos, nada salta.
export function TileSkeleton() {
  return (
    <SkeletonPulse style={styles.skeletonTile}>
      <View style={[styles.bone, { height: 140, borderRadius: 18 }]} />
      <View
        style={[styles.bone, { width: "60%", height: 14, marginTop: 14 }]}
      />
      <View
        style={[styles.bone, { width: "90%", height: 14, marginTop: 10 }]}
      />
      <View
        style={[styles.bone, { width: "40%", height: 16, marginTop: 12 }]}
      />
    </SkeletonPulse>
  );
}

const styles = StyleSheet.create({
  skeletonTile: {
    height: GIG_TILE_HEIGHT,
  },
  bone: {
    backgroundColor: colors.skeleton,
    borderRadius: 8,
  },
});
