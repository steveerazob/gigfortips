import { AFFILIATION_COPY } from "@/components/ProfileView";
import type { Affiliation } from "@/domain/entities/Profile";
import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

// Tipo de cuenta: solo lectura. Sale del correo verificado, no se elige.
export function AccountTypeRow({ affiliation }: { affiliation: Affiliation }) {
  const copy = AFFILIATION_COPY[affiliation];
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${copy.accountLabel}. Based on your ${copy.domain} email.`}
    >
      <View style={styles.icon}>
        <Ionicons name="shield-checkmark" size={18} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{copy.accountLabel}</Text>
        <Text style={styles.hint}>Based on your {copy.domain} email</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
