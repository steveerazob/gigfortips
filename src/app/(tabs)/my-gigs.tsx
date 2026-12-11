import { GigCard } from "@/components/GigCard";
import { GAP, ROW_HEIGHT } from "@/components/myGigs/myGigsLayout";
import { myGigsEmptyContent } from "@/components/myGigs/myGigsStates";
import { PendingSection } from "@/components/myGigs/PendingSection";
import { Notice } from "@/components/Notice";
import { SegmentedControl } from "@/components/SegmentedControl";
import type { Gig, MyGigsRole } from "@/domain/entities/Gig";
import { useMyGigsViewModel } from "@/presentation/viewmodels/useMyGigsViewModel";
import { colors, spacing, typography } from "@/ui/theme";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
    type LayoutChangeEvent,
    type ListRenderItem,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TWO_COLUMNS_MIN_WIDTH = 700;

const NO_GIGS: Gig[] = [];

const SUBTITLES: Record<MyGigsRole, string> = {
  posted: "Everything you've posted, in every state.",
  working: "Gigs you accepted from other students.",
};

const keyExtractor = (gig: Gig) => gig.id;

export default function MyGigsScreen() {
  const vm = useMyGigsViewModel();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Gig>>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  const columns = width >= TWO_COLUMNS_MIN_WIDTH ? 2 : 1;
  const isGrid = columns > 1;
  const endReachedLocked = useRef(true);

  const gigs = vm.state.status === "success" ? vm.state.data : NO_GIGS;

  const { refreshIfStale } = vm;
  useFocusEffect(
    useCallback(() => {
      refreshIfStale();
    }, [refreshIfStale]),
  );

  const openGig = useCallback(
    (id: string) => router.push({ pathname: "/gig/[id]", params: { id } }),
    [router],
  );
  const openPost = useCallback(() => router.push("/post"), [router]);
  const openFeed = useCallback(() => router.navigate("/"), [router]);

  const { role, selectRole } = vm;
  const onSelectRole = useCallback(
    (next: MyGigsRole) => {
      if (next === role) return;
      void Haptics.selectionAsync();
      selectRole(next);
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    },
    [role, selectRole],
  );

  const { discardPending } = vm;
  const confirmDiscard = useCallback(
    (opId: string) => {
      Alert.alert(
        "Discard this gig?",
        "It hasn't been posted yet. This can't be undone.",
        [
          { text: "Keep it", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => void discardPending(opId),
          },
        ],
      );
    },
    [discardPending],
  );

  const renderItem = useCallback<ListRenderItem<Gig>>(
    ({ item }) => (
      <View style={[styles.row, isGrid && styles.rowInGrid]}>
        <GigCard
          gig={item}
          categoryLabel={vm.categoryLabel(item.category)}
          onPress={openGig}
          onPressIn={vm.prefetchGig}
          variant="mine"
        />
      </View>
    ),
    [isGrid, vm.categoryLabel, vm.prefetchGig, openGig],
  );

  const getItemLayout = useCallback(
    (_data: unknown, index: number) => ({
      length: ROW_HEIGHT,
      offset: headerHeight + ROW_HEIGHT * index,
      index,
    }),
    [headerHeight],
  );

  const onHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    setHeaderHeight(event.nativeEvent.layout.height);
  }, []);

  const unlockEndReached = useCallback(() => {
    endReachedLocked.current = false;
  }, []);

  const onEndReached = useCallback(() => {
    if (endReachedLocked.current) return;
    endReachedLocked.current = true;
    vm.loadMore();
  }, [vm.loadMore]);

  const header = (
    <View
      style={[styles.header, { paddingTop: insets.top + spacing.lg }]}
      onLayout={onHeaderLayout}
    >
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header">
          My gigs
        </Text>
        <Text style={styles.subtitle}>{SUBTITLES[vm.role]}</Text>
      </View>
      <View style={styles.selector}>
        <SegmentedControl
          options={vm.roles}
          selected={vm.role}
          onSelect={onSelectRole}
        />
      </View>
      {vm.notice ? (
        <Notice icon="cloud-offline-outline" text={vm.notice} />
      ) : null}

      <PendingSection
        pending={vm.pending}
        categoryLabel={vm.categoryLabel}
        onDiscard={confirmDiscard}
      />
    </View>
  );

  const emptyContent = myGigsEmptyContent({
    state: vm.state,
    role: vm.role,
    hasPending: vm.pending.length > 0,
    onPost: openPost,
    onFindGig: openFeed,
    onRetry: vm.retry,
  });

  const footer = vm.loadingMore ? (
    <ActivityIndicator style={styles.footer} color={colors.primary} />
  ) : undefined;

  return (
    <View
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar style="dark" />
      <FlatList
        key={`columns-${columns}`}
        ref={listRef}
        data={gigs}
        numColumns={columns}
        columnWrapperStyle={isGrid ? styles.columns : undefined}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyContent}
        ListFooterComponent={footer}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={vm.refreshing}
            onRefresh={vm.refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressViewOffset={insets.top}
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        onScrollBeginDrag={unlockEndReached}
        onMomentumScrollBegin={unlockEndReached}
        initialNumToRender={6}
        maxToRenderPerBatch={5}
        windowSize={5}
        removeClippedSubviews
      />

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
    paddingBottom: spacing.xl,
  },
  header: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  titles: {
    paddingHorizontal: spacing.xl,
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  selector: {
    paddingHorizontal: spacing.xl,
  },
  row: {
    height: ROW_HEIGHT,
    paddingHorizontal: spacing.xl,
    paddingBottom: GAP,
  },
  rowInGrid: {
    flex: 1,
    maxWidth: "50%",
    paddingHorizontal: spacing.sm,
  },
  columns: {
    paddingHorizontal: spacing.xl - spacing.sm,
  },
  statusBarBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
});
