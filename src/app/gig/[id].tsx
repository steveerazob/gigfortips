import { CategoryCover } from "@/components/CategoryCover";
import { BackOutSheet } from "@/components/gig/BackOutSheet";
import { FloatingButton } from "@/components/gig/FloatingButton";
import { GigActionBar } from "@/components/gig/GigActionBar";
import { GigDetailBody } from "@/components/gig/GigDetailBody";
import { CONTENT_MAX_WIDTH } from "@/components/gig/gigLayout";
import { GigPrimaryAction } from "@/components/gig/GigPrimaryAction";
import { canShareGig } from "@/domain/entities/GigLink";
import { useBackOutSheet } from "@/presentation/viewmodels/useBackOutSheet";
import { useGigDetailViewModel } from "@/presentation/viewmodels/useGigDetailViewModel";
import { useGigRating } from "@/presentation/viewmodels/useGigRating";
import { colors, spacing } from "@/ui/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HERO_HEIGHT = 260;
const SHEET_OVERLAP = 24;

export default function GigDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useGigDetailViewModel(id);
  const rating = useGigRating(vm.gig);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { gig } = vm;

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [router]);

  const openShare = useCallback(
    () => router.push({ pathname: "/share/[id]", params: { id } }),
    [router, id],
  );

  const openProfile = useCallback(
    (userId: string) =>
      router.push({ pathname: "/user/[id]", params: { id: userId } }),
    [router],
  );

  const backOut = useBackOutSheet(gig, vm.clearActionError, goBack);

  const showFooter = gig !== null && vm.view.primaryAction !== null;
  const showShare = gig !== null && canShareGig(gig);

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
          !showFooter && { paddingBottom: insets.bottom + spacing.xl },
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
        {gig ? (
          <CategoryCover
            category={gig.category}
            height={HERO_HEIGHT + insets.top}
            radius={0}
            iconSize={72}
          />
        ) : (
          <View style={{ height: insets.top + 64 }} />
        )}

        <View style={[styles.sheet, gig && styles.sheetOverCover]}>
          <View style={styles.column}>
            <GigDetailBody
              state={vm.state}
              view={vm.view}
              notice={vm.notice}
              rating={rating}
              onBack={goBack}
              onRetry={vm.retry}
              onBackOut={backOut.open}
              onEmailContact={() => void vm.emailContact()}
              onOpenProfile={openProfile}
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[styles.floatingBar, { top: insets.top + spacing.sm }]}
        pointerEvents="box-none"
      >
        <FloatingButton icon="chevron-back" label="Back" onPress={goBack} />
        {showShare ? (
          <FloatingButton
            icon="qr-code-outline"
            label="Share as QR code"
            onPress={openShare}
          />
        ) : null}
      </View>

      {showFooter && gig ? (
        <GigActionBar
          gig={gig}
          error={vm.actionError}
          bottomInset={insets.bottom}
        >
          <GigPrimaryAction
            gig={gig}
            view={vm.view}
            pendingAction={vm.pendingAction}
            run={vm.run}
            onCancelled={goBack}
          />
        </GigActionBar>
      ) : null}

      {backOut.copy ? (
        <BackOutSheet
          copy={backOut.copy}
          error={vm.actionError}
          onConfirm={vm.backOut}
          onClose={backOut.close}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  sheet: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  sheetOverCover: {
    marginTop: -SHEET_OVERLAP,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  column: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
  },
  floatingBar: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
