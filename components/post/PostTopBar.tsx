import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

const CLOSE_HIT_SLOP = 12; // ícono de 24 + 12 por lado = 48 (clase User Inputs)

// Arriba: cerrar, y la confirmación de que el borrador está a salvo.
// Con contenido debajo (scrolled), una línea y una sombra suave marcan el borde.
export function PostTopBar({
  scrolled,
  paddingTop,
  draftSaved,
  onClose,
}: {
  scrolled: boolean;
  paddingTop: number;
  draftSaved: boolean;
  onClose: () => void;
}) {
  return (
    <View style={[styles.bar, scrolled && styles.barScrolled, { paddingTop }]}>
      <Pressable
        onPress={onClose}
        hitSlop={CLOSE_HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel="Close. Your draft is saved."
        style={styles.closeButton}
      >
        <Ionicons name="close" size={22} color={colors.text} />
      </Pressable>
      {draftSaved ? (
        <View style={styles.savedPill} accessibilityLiveRegion="polite">
          <Ionicons name="cloud-done-outline" size={16} color={colors.money} />
          <Text style={styles.savedText}>Draft saved</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
    zIndex: 1, // la sombra queda por ENCIMA del contenido que pasa debajo
  },
  barScrolled: {
    borderBottomColor: colors.border,
    shadowColor: colors.text,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  savedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    backgroundColor: colors.moneySoft,
  },
  savedText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.money,
  },
});
