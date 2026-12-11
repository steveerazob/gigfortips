import { COLUMN_GAP, ROW_GAP } from "@/components/home/homeLayout";
import { TileSkeleton } from "@/components/home/TileSkeleton";
import { StateMessage } from "@/components/StateMessage";
import type { FeedList } from "@/presentation/viewmodels/useFeedViewModel";
import { colors, spacing, typography } from "@/ui/theme";
import type { ReactElement } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

// Lo que la lista del feed muestra cuando NO hay tarjetas, y al final.
// Son funciones que devuelven un elemento (o undefined), no componentes: la
// FlatList recibe exactamente lo mismo que antes, sin una capa extra.

const SKELETON_KEYS = [0, 1, 2, 3];

function loadingGrid(): ReactElement {
  return (
    <View
      style={styles.skeletonGrid}
      accessible
      accessibilityLabel="Loading gigs"
    >
      {SKELETON_KEYS.map((key) => (
        <View key={key} style={styles.skeletonCell}>
          <TileSkeleton />
        </View>
      ))}
    </View>
  );
}

// En una categoría, invitar a mirar otra; en "All", invitar a publicar.
function emptyMessage(label: string | null, onPost: () => void): ReactElement {
  if (label) {
    return (
      <StateMessage
        icon="search-outline"
        title={`No ${label} gigs yet`}
        body="Try another category or check back soon."
      />
    );
  }
  return (
    <StateMessage
      icon="briefcase-outline"
      title="No gigs here yet"
      body="Be the first to post one. It only takes a minute."
      actionLabel="Post a gig"
      onAction={onPost}
    />
  );
}

// Depende del ESTADO, no de que la lista esté vacía: así "No gigs" nunca
// parpadea durante la carga (Lists II).
export function feedEmptyContent(
  list: FeedList,
  label: string | null,
  onPost: () => void,
): ReactElement | undefined {
  switch (list.state.status) {
    case "loading":
      return loadingGrid();
    case "empty":
      return emptyMessage(label, onPost);
    case "error":
      return (
        <StateMessage
          icon="alert-circle-outline"
          title="Can't load gigs"
          body={list.state.message}
          actionLabel="Try again"
          onAction={list.retry}
        />
      );
    case "offline":
      return (
        <StateMessage
          icon="cloud-offline-outline"
          title="You're offline"
          body="Connect to the internet to see gigs from your campus."
          actionLabel="Try again"
          onAction={list.retry}
        />
      );
    default:
      return undefined;
  }
}

// Al final: cargando más, o "ya viste todo" si hay tarjetas y no hay más páginas.
export function feedFooter(
  list: FeedList,
  count: number,
): ReactElement | undefined {
  if (list.loadingMore) {
    return <ActivityIndicator style={styles.footer} color={colors.primary} />;
  }
  if (!list.hasMore && count > 0) {
    return <Text style={styles.footerText}>You're all caught up</Text>;
  }
  return undefined;
}

const styles = StyleSheet.create({
  skeletonGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: spacing.xl - COLUMN_GAP / 2,
  },
  skeletonCell: {
    width: "50%",
    paddingHorizontal: COLUMN_GAP / 2,
    paddingBottom: ROW_GAP,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.lg,
  },
});
