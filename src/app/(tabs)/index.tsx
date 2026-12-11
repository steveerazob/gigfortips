import { CategoryChips, createChipRowSync } from "@/components/CategoryChips";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { GigCard } from "@/components/GigCard";
import { CompactBar } from "@/components/home/CompactBar";
import { countLabel, FeedPane } from "@/components/home/FeedPane";
import { GreetingHeader } from "@/components/home/GreetingHeader";
import {
    COLUMN_GAP,
    ROW_GAP,
    ROW_HEIGHT,
    THREE_COLUMNS_MIN_WIDTH,
} from "@/components/home/homeLayout";
import { NewTodayCarousel } from "@/components/home/NewTodayCarousel";
import { NextStepCard } from "@/components/home/NextStepCard";
import type { Gig } from "@/domain/entities/Gig";
import { useFeedViewModel } from "@/presentation/viewmodels/useFeedViewModel";
import { useHomeHeaderViewModel } from "@/presentation/viewmodels/useHomeHeaderViewModel";
import { colors, spacing } from "@/ui/theme";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useRef, useState } from "react";
import {
    FlatList,
    StyleSheet,
    useWindowDimensions,
    View,
    type ListRenderItem,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
  const vm = useFeedViewModel();
  const header = useHomeHeaderViewModel();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();

  const allListRef = useRef<FlatList<Gig>>(null);
  const keptListRef = useRef<FlatList<Gig>>(null);
  const isAll = vm.selectedCategory === null;
  const activeListRef = isAll ? allListRef : keptListRef;

  const [chipsSync] = useState(createChipRowSync);
  const [compact, setCompact] = useState(false);

  const columns = width >= THREE_COLUMNS_MIN_WIDTH ? 3 : 2;

  const { refreshIfStale } = header;
  useFocusEffect(
    useCallback(() => {
      refreshIfStale();
    }, [refreshIfStale]),
  );

  const openPost = useCallback(() => router.push("/post"), [router]);

  const openScan = useCallback(() => router.push("/scan"), [router]);

  const openProfile = useCallback(() => router.navigate("/profile"), [router]);

  const openGig = useCallback(
    (id: string) => router.push({ pathname: "/gig/[id]", params: { id } }),
    [router],
  );

  const scrollToTop = useCallback(() => {
    activeListRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, [activeListRef]);

  const renderItem = useCallback<ListRenderItem<Gig>>(
    ({ item }) => (
      <View style={[styles.cell, { maxWidth: `${100 / columns}%` }]}>
        <GigCard
          gig={item}
          categoryLabel={vm.categoryLabel(item.category)}
          onPress={openGig}
          onPressIn={vm.prefetchGig}
        />
      </View>
    ),
    [columns, vm.categoryLabel, vm.prefetchGig, openGig],
  );

  const onSelectCategory = useCallback(
    (id: string | null) => {
      const target = id === null ? allListRef : keptListRef;
      target.current?.scrollToOffset({ offset: 0, animated: false });
      setCompact(false);
      vm.selectCategory(id);
    },
    [vm.selectCategory],
  );

  const renderTop = (visible: boolean) => (
    <>
      <GreetingHeader
        daytime={header.daytime}
        dayLabel={header.dayLabel}
        greeting={header.greeting}
        firstName={header.firstName}
        displayName={header.displayName}
        avatar={header.avatar}
        onScan={openScan}
        onOpenProfile={openProfile}
      />
      {header.nextStep ? (
        <NextStepCard
          step={header.nextStep}
          onPress={() => openGig(header.nextStep!.gig.id)}
        />
      ) : null}
      <CategoryChips
        categories={vm.categories}
        selected={vm.selectedCategory}
        onSelect={onSelectCategory}
        sync={chipsSync}
        visible={visible}
      />
    </>
  );

  const newToday =
    header.newToday.length > 0 ? (
      <NewTodayCarousel
        gigs={header.newToday}
        categoryLabel={vm.categoryLabel}
        onOpen={openGig}
        onPrefetch={vm.prefetchGig}
      />
    ) : null;

  const activeLabel = isAll ? null : vm.selectedLabel;
  const listTitle = activeLabel ? `${activeLabel} gigs` : "All open gigs";

  const sharedPaneProps = {
    columns,
    topInset: insets.top,
    renderItem,
    onRefreshHeader: refreshIfStale,
    onCompactChange: setCompact,
    onPost: openPost,
  };

  return (
    <View
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <StatusBar style="dark" />

      <View style={styles.panes}>
        <FeedPane
          {...sharedPaneProps}
          key={`all-${columns}`}
          listRef={allListRef}
          list={vm.all}
          active={isAll}
          label={null}
          top={renderTop(isAll)}
          extra={newToday}
        />
        {vm.kept ? (
          <FeedPane
            {...sharedPaneProps}
            key={`kept-${columns}`}
            listRef={keptListRef}
            list={vm.kept}
            active={!isAll}
            label={vm.keptLabel}
            top={renderTop(!isAll)}
            extra={null}
          />
        ) : null}
      </View>

      <View style={[styles.fabSlot, { right: spacing.xl + insets.right }]}>
        <FloatingActionButton
          icon="add"
          label="Post a gig"
          onPress={openPost}
        />
      </View>

      <View
        style={[styles.statusBarBackdrop, { height: insets.top }]}
        pointerEvents="none"
      />

      <CompactBar
        visible={compact}
        topInset={insets.top}
        title={listTitle}
        count={countLabel(vm.active)}
        onPressTitle={scrollToTop}
        onScan={openScan}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  panes: {
    flex: 1,
  },
  cell: {
    flex: 1,
    height: ROW_HEIGHT,
    paddingHorizontal: COLUMN_GAP / 2,
    paddingBottom: ROW_GAP,
  },
  fabSlot: {
    position: "absolute",
    bottom: spacing.xl,
  },
  statusBarBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
  },
});
