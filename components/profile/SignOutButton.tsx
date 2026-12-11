import { colors, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

export function SignOutButton({
  onPress,
  loading,
}: {
  onPress: () => void;
  loading: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ busy: loading }}
      android_ripple={{ color: colors.dangerRipple, foreground: true }}
      style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={colors.danger} />
      ) : (
        <>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.signOutText}>Sign out</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.danger,
    overflow: "hidden",
  },
  signOutText: {
    ...typography.subheading,
    color: colors.danger,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
