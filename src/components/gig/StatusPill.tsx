import {
  type StatusTone,
} from "@/presentation/viewmodels/useGigDetailViewModel";
import { colors, fonts, radius, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

const PILL_COLORS: Record<StatusTone, { background: string; text: string }> = {
  open: { background: colors.moneySoft, text: colors.money },
  active: { background: colors.primarySoft, text: colors.primary },
  done: { background: colors.moneySoft, text: colors.money },
  closed: { background: colors.border, text: colors.textMuted },
};

export function StatusPill({ label, tone }: { label: string; tone: StatusTone }) {
  const palette = PILL_COLORS[tone];
  return (
    <View style={[styles.pill, { backgroundColor: palette.background }]}>
      {tone === "done" ? (
        <Ionicons name="checkmark-circle" size={14} color={palette.text} />
      ) : null}
      <Text style={[styles.pillText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.chip,
  },
  pillText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
});
