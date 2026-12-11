import { QUICK_PRICES } from "@/presentation/viewmodels/postGigForm";
import { brand, colors, fonts, radius, spacing } from "@/ui/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";

// Precios rápidos ($5, $10…): un toque y listo (Tidwell: Good Defaults).
export function QuickPrices({
  priceCents,
  onChoose,
}: {
  priceCents: number | null;
  onChoose: (dollars: number) => void;
}) {
  return (
    <View style={styles.row}>
      {QUICK_PRICES.map((dollars) => {
        const active = priceCents === dollars * 100;
        return (
          <Pressable
            key={dollars}
            onPress={() => onChoose(dollars)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${dollars} dollars`}
            hitSlop={{ top: 4, bottom: 4 }}
            style={({ pressed }) => [
              styles.chip,
              active && styles.chipActive,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.text, active && styles.textActive]}>
              ${dollars}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    minWidth: 52,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  textActive: {
    color: brand.ivory,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
