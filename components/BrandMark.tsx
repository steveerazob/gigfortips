import { brand, fonts, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

// Emblema temporal: se reemplaza cuando tengas el logo propio.
const MARK = 68;

export function BrandMark() {
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="header"
      accessibilityLabel="GigForTips"
    >
      <View style={styles.ring}>
        <Ionicons name="briefcase-outline" size={26} color={brand.goldBright} />
      </View>
      <Text style={styles.wordmark}>
        GigFor<Text style={styles.accent}>Tips</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: spacing.md,
  },
  ring: {
    width: MARK,
    height: MARK,
    borderRadius: MARK / 2,
    borderWidth: 2,
    borderColor: brand.gold,
    backgroundColor: brand.navyRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  wordmark: {
    fontFamily: fonts.display,
    fontSize: 32,
    color: brand.ivory,
    letterSpacing: 0.5,
  },
  accent: {
    fontFamily: fonts.displayItalic,
    color: brand.goldBright,
  },
});
