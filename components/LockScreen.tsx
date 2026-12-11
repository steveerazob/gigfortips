import { PrimaryButton } from "@/components/PrimaryButton";
import { useLockScreenViewModel } from "@/presentation/viewmodels/useLockScreenViewModel";
import { brand, colors, fonts, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import {
    ActivityIndicator,
    Alert,
    BackHandler,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ICON_CIRCLE = 88;
const CONTENT_MAX_WIDTH = 420;

export function LockScreen() {
  const vm = useLockScreenViewModel();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true,
    );
    return () => subscription.remove();
  }, []);

  function confirmSignOut() {
    Alert.alert(
      "Sign out?",
      "You'll need your email and password to sign in again. Gigs that weren't posted yet will be discarded.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: () => void vm.signOut(),
        },
      ],
    );
  }

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.xl,
          paddingLeft: insets.left + spacing.xl,
          paddingRight: insets.right + spacing.xl,
        },
      ]}
      accessibilityViewIsModal
    >
      <StatusBar style="light" />

      <View style={styles.column}>
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed" size={40} color={brand.goldBright} />
        </View>

        <Text style={styles.title} accessibilityRole="header">
          GigForTips is locked
        </Text>
        <Text style={styles.body}>
          Use your fingerprint or your phone's screen lock to continue.
        </Text>

        {vm.error ? (
          <View style={styles.errorRow} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={16} color={brand.coralSoft} />
            <Text style={styles.errorText}>{vm.error}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <PrimaryButton
            title="Unlock"
            variant="gold"
            trailingIcon="finger-print"
            onPress={() => void vm.unlock()}
            loading={vm.unlocking}
          />

          <Pressable
            onPress={confirmSignOut}
            disabled={vm.signingOut}
            hitSlop={12}
            accessibilityRole="button"
            style={styles.signOut}
          >
            {vm.signingOut ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <Text style={styles.signOutText}>Sign out</Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: brand.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  column: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignItems: "center",
    gap: spacing.md,
  },
  iconCircle: {
    width: ICON_CIRCLE,
    height: ICON_CIRCLE,
    borderRadius: ICON_CIRCLE / 2,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.surface,
    textAlign: "center",
  },
  body: {
    ...typography.body,
    color: brand.softWhite,
    textAlign: "center",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: brand.coralSoft,
    flexShrink: 1,
  },
  actions: {
    width: "100%",
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  signOut: {
    alignSelf: "center",
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  signOutText: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.surface,
    textDecorationLine: "underline",
  },
});
