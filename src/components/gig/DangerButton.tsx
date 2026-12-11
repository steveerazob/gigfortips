import { PressableScale } from "@/components/PressableScale";
import { colors, radius, typography } from "@/ui/theme";
import { ActivityIndicator, StyleSheet, Text } from "react-native";

export function DangerButton({
  title,
  onPress,
  loading,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  loading: boolean;
  disabled?: boolean;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled }}
      onPress={onPress}
      disabled={loading || disabled}
      android_ripple={{ color: colors.dangerRipple, foreground: true }}
      style={[styles.dangerButton, disabled && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color={colors.danger} />
      ) : (
        <Text style={styles.dangerText}>{title}</Text>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  dangerButton: {
    minHeight: 52,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  disabled: {
    opacity: 0.4,
  },
  dangerText: {
    ...typography.subheading,
    color: colors.danger,
  },
});
