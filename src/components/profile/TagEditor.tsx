import { PROFILE_LIMITS } from "@/domain/entities/Profile";
import { brand, colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

// Etiquetas: escribe, toca "+" (o Enter) y aparece un chip. Tocar un chip lo quita.
export function TagEditor({
  label,
  hint,
  placeholder,
  tags,
  input,
  error,
  onChangeInput,
  onAdd,
  onRemove,
}: {
  label: string;
  hint: string;
  placeholder: string;
  tags: string[];
  input: string;
  error?: string;
  onChangeInput: (value: string) => void;
  onAdd: () => void;
  onRemove: (tag: string) => void;
}) {
  const full = tags.length >= PROFILE_LIMITS.tagsMax;
  return (
    <View style={styles.section}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.hint}>
          {tags.length}/{PROFILE_LIMITS.tagsMax}
        </Text>
      </View>

      {tags.length > 0 ? (
        <View style={styles.chips}>
          {tags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => onRemove(tag)}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${tag}`}
              hitSlop={{ top: 4, bottom: 4 }}
              style={({ pressed }) => [
                styles.tagChip,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.tagChipText}>{tag}</Text>
              <Ionicons name="close" size={14} color={colors.primary} />
            </Pressable>
          ))}
        </View>
      ) : null}

      {full ? null : (
        <View style={[styles.tagInputRow, error ? styles.inputError : null]}>
          <TextInput
            value={input}
            onChangeText={onChangeInput}
            placeholder={placeholder}
            placeholderTextColor={brand.placeholder}
            maxLength={PROFILE_LIMITS.tagMax}
            returnKeyType="done"
            submitBehavior="submit" // el teclado sigue abierto para agregar otra
            onSubmitEditing={onAdd}
            disableFullscreenUI
            accessibilityLabel={`Add to ${label}`}
            style={styles.tagInput}
          />
          <Pressable
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel={`Add to ${label}`}
            hitSlop={8}
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add" size={20} color={brand.ivory} />
          </Pressable>
        </View>
      )}

      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <Text style={styles.hint}>{full ? "Tap one to remove it." : hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.primarySoft,
  },
  tagChipText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.primary,
  },
  tagInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    minHeight: 52,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.danger,
  },
  tagInput: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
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
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
