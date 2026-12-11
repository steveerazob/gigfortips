import { YEAR_LABELS } from "@/components/ProfileView";
import { STUDENT_YEARS, type StudentYear } from "@/domain/entities/Profile";
import { brand, colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

// El año de estudio: una sola opción, y tocar la elegida la quita (es opcional).
export function YearPicker({
  value,
  error,
  onToggle,
}: {
  value: StudentYear | null;
  error?: string;
  onToggle: (year: StudentYear) => void;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>Year</Text>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {STUDENT_YEARS.map((year) => {
          const active = value === year;
          return (
            <Pressable
              key={year}
              onPress={() => onToggle(year)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              hitSlop={{ top: 4, bottom: 4 }}
              style={({ pressed }) => [
                styles.chip,
                active && styles.chipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {YEAR_LABELS[year]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  label: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
  chipTextActive: {
    color: brand.ivory,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.danger,
    flexShrink: 1,
  },
});
