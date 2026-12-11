import { brand, colors, fonts, spacing, typography } from "@/ui/theme";
import { Pressable, StyleSheet, Text } from "react-native";

// Reenviar el código: con cuenta regresiva, y resaltado si el código venció.
// Lo usan Verify y Forgot password.
export function ResendCodeButton({
  label,
  canResend,
  sending,
  expired,
  onPress,
}: {
  label: string; // "Resend code in 0:42" / "Resend code"
  canResend: boolean;
  sending: boolean;
  expired: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!canResend}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canResend }}
      hitSlop={spacing.md}
      style={styles.resend}
    >
      <Text
        style={[
          styles.text,
          !canResend && styles.disabled,
          expired && canResend && styles.highlight,
        ]}
      >
        {sending ? "Sending…" : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  resend: {
    alignSelf: "center",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  text: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.surface,
    textDecorationLine: "underline",
  },
  disabled: {
    color: brand.softWhite,
    textDecorationLine: "none",
  },
  highlight: {
    color: brand.goldBright,
  },
});
