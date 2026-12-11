import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

// Al volver a Post con un borrador guardado: se avisa, y se puede empezar de cero.
export function RestoredDraftBanner({ onDiscard }: { onDiscard: () => void }) {
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Ionicons name="document-text-outline" size={18} color={colors.primary} />
      <Text style={styles.text}>We restored your draft.</Text>
      <Pressable
        onPress={onDiscard}
        hitSlop={spacing.md}
        accessibilityRole="button"
        accessibilityLabel="Discard draft and start over"
      >
        <Text style={styles.action}>Discard</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.button,
    backgroundColor: colors.primarySoft,
  },
  text: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.primary,
    flex: 1,
  },
  action: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.danger,
  },
});
