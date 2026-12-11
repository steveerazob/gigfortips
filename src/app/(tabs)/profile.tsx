import { Notice } from "@/components/Notice";
import {
    ActivityItem,
    AppLockFooter,
    InfoRow,
    LinkRow,
    Section,
    SwitchRow,
} from "@/components/profile/ProfileRows";
import { SignOutButton } from "@/components/profile/SignOutButton";
import { StatsCard } from "@/components/profile/StatsCard";
import { UserAvatar } from "@/components/UserAvatar";
import { useAccountViewModel } from "@/presentation/viewmodels/useAccountViewModel";
import { useMyAvatar } from "@/presentation/viewmodels/useMyAvatar";
import { colors, maxWidths, shadows, spacing, typography } from "@/ui/theme";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useRef } from "react";
import {
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AVATAR = 88;

export default function ProfileScreen() {
  const vm = useAccountViewModel();
  const avatar = useMyAvatar();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { refreshIfStale } = vm;
  const navigating = useRef(false);
  const openOnce = useCallback((go: () => void) => {
    if (navigating.current) return;
    navigating.current = true;
    go();
  }, []);

  useFocusEffect(
    useCallback(() => {
      navigating.current = false;
      refreshIfStale();
    }, [refreshIfStale]),
  );

  function confirmSignOut() {
    const pending = vm.pendingCount;
    const message =
      pending > 0
        ? `You have ${pending} gig${pending === 1 ? "" : "s"} waiting to post. ` +
          `Signing out will discard ${pending === 1 ? "it" : "them"}.`
        : "You'll need your email and password to sign in again.";

    Alert.alert("Sign out?", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: pending > 0 ? "Discard and sign out" : "Sign out",
        style: "destructive",
        onPress: () => void vm.signOut(),
      },
    ]);
  }

  if (!vm.user) return null;
  const myId = vm.user.id;

  return (
    <View
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.xl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={vm.refreshing}
            onRefresh={vm.refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressViewOffset={insets.top}
          />
        }
      >
        <View style={styles.column}>
          <View style={styles.hero}>
            <Pressable
              onPress={() => openOnce(() => router.push("/edit-profile"))}
              accessibilityRole="button"
              accessibilityLabel="Change your avatar"
              style={({ pressed }) => pressed && styles.pressed}
            >
              <UserAvatar
                name={vm.user.displayName}
                avatar={avatar}
                size={AVATAR}
                tone="brand"
                style={styles.avatar}
              />
            </Pressable>
            <Text style={styles.name} accessibilityRole="header">
              {vm.user.displayName}
            </Text>
            {vm.memberSince ? (
              <Text style={styles.since}>{vm.memberSince}</Text>
            ) : null}
          </View>

          {vm.notice ? (
            <Notice
              icon="cloud-offline-outline"
              text={vm.notice}
              style={styles.flush}
            />
          ) : null}

          <StatsCard
            state={vm.statsState}
            stats={vm.stats}
            onRetry={vm.retry}
          />

          {vm.activity ? (
            <Section title="Activity">
              {vm.activity.map((row) => (
                <ActivityItem key={row.id} row={row} />
              ))}
              <LinkRow
                icon="briefcase-outline"
                label="View my gigs"
                onPress={() => openOnce(() => router.navigate("/my-gigs"))}
              />
            </Section>
          ) : null}

          <Section title="Public profile">
            <LinkRow
              icon="create-outline"
              label="Edit profile"
              onPress={() => openOnce(() => router.push("/edit-profile"))}
            />
            <LinkRow
              icon="eye-outline"
              label="See how others see you"
              onPress={() =>
                openOnce(() =>
                  router.push({ pathname: "/user/[id]", params: { id: myId } }),
                )
              }
            />
          </Section>

          <Section
            title="Security"
            footer={<AppLockFooter setting={vm.appLock} />}
          >
            <SwitchRow
              icon="finger-print-outline"
              label="Lock with fingerprint"
              value={vm.appLock.enabled}
              disabled={vm.appLock.busy || vm.appLock.available === false}
              busy={vm.appLock.busy}
              onChange={(next) => void vm.toggleAppLock(next)}
            />
          </Section>

          <Section title="Account">
            <InfoRow icon="mail-outline" label={vm.user.email} />
          </Section>

          <SignOutButton onPress={confirmSignOut} loading={vm.signingOut} />
        </View>
      </ScrollView>

      <View
        style={[styles.statusBarBackdrop, { height: insets.top }]}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  column: {
    width: "100%",
    maxWidth: maxWidths.page,
    alignSelf: "center",
    gap: spacing.xl,
  },
  flush: {
    marginHorizontal: 0,
  },
  hero: {
    alignItems: "center",
    gap: spacing.sm,
  },
  avatar: {
    borderWidth: 3,
    borderColor: colors.surface,
    marginBottom: spacing.xs,
    ...shadows.card,
  },
  name: {
    ...typography.title,
    color: colors.text,
    textAlign: "center",
  },
  since: {
    ...typography.caption,
    color: colors.textMuted,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  statusBarBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
  },
});
