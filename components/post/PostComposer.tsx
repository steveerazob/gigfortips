import { FieldError, FieldHeader } from "@/components/post/FormParts";
import { GIG_LIMITS } from "@/domain/rules/gigRules";
import { brand, colors, fonts, shadows, spacing, typography } from "@/ui/theme";
import { StyleSheet, TextInput, View } from "react-native";

type Props = {
  title: string;
  description: string;
  titleCount: string;
  descriptionCount: string;
  titleError?: string;
  descriptionError?: string;
  focused: boolean; // ¿se está escribiendo en la tarjeta?
  onChangeTitle: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onFocusField: (field: "title" | "details" | null) => void;
};

// Título y detalles en UNA tarjeta: un solo lugar para escribir, como el
// redactor de un correo.
export function PostComposer({
  title,
  description,
  titleCount,
  descriptionCount,
  titleError,
  descriptionError,
  focused,
  onChangeTitle,
  onChangeDescription,
  onFocusField,
}: Props) {
  return (
    <View
      style={[styles.composer, focused && styles.composerFocused]}
    >
      <FieldHeader label="Title" counter={titleCount} />
      <TextInput
        value={title}
        onChangeText={onChangeTitle}
        placeholder="e.g. Help me move a couch to the parking lot"
        placeholderTextColor={brand.placeholder}
        maxLength={GIG_LIMITS.titleMax}
        autoCapitalize="sentences"
        multiline
        submitBehavior="blurAndSubmit"
        returnKeyType="done"
        // Android, en horizontal: sin esto el teclado tapa la app con su
        // propio cuadro negro de edición.
        disableFullscreenUI
        onFocus={() => onFocusField("title")}
        onBlur={() => onFocusField(null)}
        accessibilityLabel="Gig title"
        style={styles.titleInput}
      />
      {titleError ? (
        <FieldError text={titleError} />
      ) : null}

      <View style={styles.composerDivider} />

      <FieldHeader
        label="Details"
        tag="Optional"
        counter={descriptionCount}
      />
      <TextInput
        value={description}
        onChangeText={onChangeDescription}
        placeholder="What, where and when. For example: Saturday 10 am, Library 2nd floor. Bring a dolly."
        placeholderTextColor={brand.placeholder}
        maxLength={GIG_LIMITS.descriptionMax}
        multiline
        textAlignVertical="top"
        disableFullscreenUI
        onFocus={() => onFocusField("details")}
        onBlur={() => onFocusField(null)}
        accessibilityLabel="Details, optional"
        style={styles.detailsInput}
      />
      {descriptionError ? (
        <FieldError text={descriptionError} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // ---- La tarjeta para escribir ----
  composer: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  composerFocused: {
    borderColor: colors.primary,
  },
  titleInput: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    lineHeight: 28,
    color: colors.text,
    padding: 0,
    minHeight: 56, // dos líneas: el título tiene espacio para respirar
    textAlignVertical: "top",
  },
  composerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  detailsInput: {
    ...typography.body,
    color: colors.text,
    padding: 0,
    minHeight: 110,
  },
});
