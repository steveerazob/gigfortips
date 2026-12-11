import { Notice } from "@/components/Notice";
import { ProfileView } from "@/components/ProfileView";
import { StateMessage } from "@/components/StateMessage";
import { usePublicProfileViewModel } from "@/presentation/viewmodels/usePublicProfileViewModel";
import { colors, fonts, maxWidths, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, type ReactElement } from "react";
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PublicProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = usePublicProfileViewModel(id);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [router]);

  let body: ReactElement;
  switch (vm.state.status) {
    case "loading":
      body = (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      );
      break;
    case "not_found":
      body = (
        <StateMessage
          icon="person-remove-outline"
          title="This profile isn't available"
          body="The account may no longer exist."
          actionLabel="Go back"
          onAction={goBack}
        />
      );
      break;
    case "offline":
      body = (
        <StateMessage
          icon="cloud-offline-outline"
          title="You're offline"
          body="Connect to the internet to see this profile."
          actionLabel="Try again"
          onAction={vm.retry}
        />
      );
      break;
    case "error":
      body = (
        <StateMessage
          icon="alert-circle-outline"
          title="Can't load this profile"
          body="Please try again."
          actionLabel="Try again"
          onAction={vm.retry}
        />
      );
      break;
    case "success":
      body = (
        <View style={styles.success}>
          {vm.notice ? (
            <Notice
              icon="cloud-offline-outline"
              text={vm.notice}
              style={styles.flush}
            />
          ) : null}
          <ProfileView profile={vm.state.profile} isMe={vm.isMe} />
          {vm.isMe ? (
            <Pressable
              onPress={() => router.push("/edit-profile")}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.editButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="create-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.editText}>Edit profile</Text>
            </Pressable>
          ) : null}
        </View>
      );
      break;
  }

  return (
    <View
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar style="dark" />
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={goBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={vm.refreshing}
            onRefresh={vm.refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.column}>{body}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  column: {
    width: "100%",
    maxWidth: maxWidths.form,
    alignSelf: "center",
  },
  loading: {
    paddingVertical: spacing.xxl * 2,
  },
  success: {
    gap: spacing.xl,
  },
  flush: {
    marginHorizontal: 0,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surface,
  },
  editText: {
    ...typography.subheading,
    fontFamily: fonts.semibold,
    color: colors.primary,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
