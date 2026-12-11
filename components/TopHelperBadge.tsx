import { brand, colors, fonts, radius } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

export function TopHelperBadge({ small = false }: { small?: boolean }) {
  return (
    <View
      style={[styles.badge, small && styles.small]}
      accessible
      accessibilityLabel="Top Helper"
    >
      <Ionicons name="ribbon" size={small ? 11 : 13} color={brand.goldInk} />
      <Text style={[styles.text, small && styles.smallText]}>Top Helper</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.chip,
    backgroundColor: colors.accentSoft,
  },
  small: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  text: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.3,
    color: brand.goldInk,
  },
  smallText: {
    fontSize: 10.5,
  },
});
