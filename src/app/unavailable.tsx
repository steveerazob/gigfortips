import { PrimaryButton } from "@/components/PrimaryButton";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { colors, spacing, typography } from "@/ui/theme";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function UnavailableScreen() {
  const restore = useSessionStore((s) => s.restore);
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    await restore();
    setRetrying(false);
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Can't reach the server</Text>
      <Text style={styles.body}>
        Check your connection and try again. Your session is still saved on this
        phone.
      </Text>
      <PrimaryButton title="Try again" onPress={retry} loading={retrying} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
});
