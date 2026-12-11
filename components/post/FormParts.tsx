import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

// Piezas pequeñas del formulario de "Post a gig".

export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionHeading} accessibilityRole="header">
        {title}
      </Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

// La cabecera de un campo dentro de la tarjeta: nombre, etiqueta y contador.
export function FieldHeader({
  label,
  tag,
  counter,
}: {
  label: string;
  tag?: string;
  counter: string;
}) {
  return (
    <View style={styles.fieldHeader}>
      <View style={styles.fieldHeaderLeft}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {tag ? <Text style={styles.tag}>{tag}</Text> : null}
      </View>
      <Text style={styles.counter}>{counter}</Text>
    </View>
  );
}

export function FieldError({ text, centered }: { text: string; centered?: boolean }) {
  return (
    <View
      style={[styles.errorRow, centered && styles.errorRowCentered]}
      accessibilityLiveRegion="polite"
    >
      <Ionicons name="alert-circle" size={16} color={colors.danger} />
      <Text style={styles.errorText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fieldHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  fieldLabel: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
  tag: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    fontSize: 11,
    color: colors.textMuted,
    backgroundColor: colors.skeleton,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radius.chip,
    overflow: "hidden",
  },
  counter: {
    ...typography.caption,
    color: colors.textMuted,
  },
  sectionTitle: {
    gap: 2,
  },
  sectionHeading: {
    ...typography.heading,
    color: colors.text,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
  },
  // ---- Errores ----
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    flexShrink: 1,
  },
  errorRowCentered: {
    justifyContent: "center",
  },
  errorText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.danger,
    flexShrink: 1,
  },
});
