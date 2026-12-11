import { PressableScale } from "@/components/PressableScale";
import type { TipSuggestion as Suggestion } from "@/presentation/viewmodels/useTipSuggestion";
import { brand, colors, fonts, radius, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  suggestion: Suggestion;
  onUse: () => void;
};

// "Students usually tip $10–$15 for Tech help." Con un toque se usa el precio
// típico. Es una guía, no una regla: el precio lo decide quien publica.
export function TipSuggestion({ suggestion, onUse }: Props) {
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <Ionicons name="people-outline" size={18} color={brand.goldInk} />
      <Text style={styles.text}>{suggestion.text}</Text>
      {suggestion.applied ? (
        <Ionicons
          name="checkmark-circle"
          size={20}
          color={colors.money}
          accessibilityLabel="You're using the usual tip"
        />
      ) : (
        <PressableScale
          onPress={onUse}
          haptic="select"
          pressedScale={0.94}
          hitSlop={{ top: 8, bottom: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`Use ${suggestion.typicalDollars} dollars`}
          style={styles.use}
        >
          <Text style={styles.useText}>Use ${suggestion.typicalDollars}</Text>
        </PressableScale>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.warm,
  },
  text: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.warmInk,
  },
  use: {
    minHeight: 32,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  useText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text,
  },
});
