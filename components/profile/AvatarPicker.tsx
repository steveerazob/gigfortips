import { SkeletonPulse } from "@/components/SkeletonPulse";
import { AVATAR_OPTION, AvatarOption } from "@/components/profile/AvatarOption";
import { UserAvatar } from "@/components/UserAvatar";
import type { AvatarChoice } from "@/domain/entities/Avatar";
import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  initialsName: string; // para la opción "tus iniciales"
  options: AvatarChoice[];
  ready: boolean; // false: círculos grises mientras se dibujan
  isChosen: (choice: AvatarChoice | null) => boolean;
  onChoose: (choice: AvatarChoice | null) => void;
  onShuffle: () => void;
  error?: string;
};

// Elegir avatar: un dibujo hecho en el teléfono (DiceBear), o tus iniciales.
export function AvatarPicker({
  initialsName,
  options,
  ready,
  isChosen,
  onChoose,
  onShuffle,
  error,
}: Props) {
  return (
    <View style={styles.section}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Avatar</Text>
        <Pressable
          onPress={onShuffle}
          accessibilityRole="button"
          accessibilityLabel="Show other avatars"
          hitSlop={8}
          style={({ pressed }) => [
            styles.shuffle,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="shuffle" size={16} color={colors.primary} />
          <Text style={styles.shuffleText}>Shuffle</Text>
        </Pressable>
      </View>
      <View style={styles.avatarGrid} accessibilityRole="radiogroup">
        <AvatarOption
          label="Use my initials"
          selected={isChosen(null)}
          onPress={() => onChoose(null)}
        >
          <UserAvatar
            name={initialsName}
            avatar={null}
            size={AVATAR_OPTION}
            tone="brand"
          />
        </AvatarOption>
        {options.map((choice, index) => (
          <AvatarOption
            key={choice.seed}
            label={`Avatar ${index + 1}`}
            selected={isChosen(choice)}
            onPress={() => onChoose(choice)}
          >
            {ready ? (
              <UserAvatar name="" avatar={choice} size={AVATAR_OPTION} />
            ) : (
              <SkeletonPulse style={styles.avatarBone} />
            )}
          </AvatarOption>
        ))}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <Text style={styles.hint}>
          Drawn on your phone, no photo needed. Tap Shuffle for more.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // ---- Avatar ----
  shuffle: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: 32,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.primarySoft,
  },
  shuffleText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.primary,
  },
  // Siempre 4 por fila (12 = 4 x 3), también en pantallas anchas.
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: spacing.md,
  },
  avatarBone: {
    width: AVATAR_OPTION,
    height: AVATAR_OPTION,
    borderRadius: AVATAR_OPTION / 2,
    backgroundColor: colors.skeleton,
  },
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
