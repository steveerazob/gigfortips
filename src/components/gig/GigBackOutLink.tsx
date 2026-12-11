import { PressableScale } from "@/components/PressableScale";
import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  prompt: string;
  label: string;
  onPress: () => void;
};

export function GigBackOutLink({ prompt, label, onPress }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.prompt}>{prompt}</Text>
      <PressableScale
        onPress={onPress}
        accessibilityRole="button"
        accessibilityHint="Opens a short form to tell them why"
        hitSlop={spacing.sm}
        haptic="tap"
        style={styles.link}
      >
        <Text style={styles.linkText}>{label}</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.danger} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.soft,
  },
  prompt: {
    ...typography.body,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    minHeight: 44,
  },
  linkText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.danger,
  },
});
