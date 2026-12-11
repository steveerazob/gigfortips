import { feedEmptyContent, feedFooter } from "@/components/home/feedStates";
import {
    COLUMN_GAP,
    COMPACT_BAR_HEIGHT,
    FAB_CLEARANCE,
    ROW_HEIGHT,
} from "@/components/home/homeLayout";
import { Notice } from "@/components/Notice";
import type { Gig } from "@/domain/entities/Gig";
import { type FeedList } from "@/presentation/viewmodels/useFeedViewModel";
import { colors, fonts, spacing, typography } from "@/ui/theme";
import { useCallback, useRef, type ReactElement, type RefObject } from "react";
import {
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
    type LayoutChangeEvent,
    type ListRenderItem,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
} from "react-native";

const NO_GIGS: Gig[] = [];

const keyExtractor = (gig: Gig) => gig.id; // por id, nunca por índice (Lists I)

// Cuántos hay: exacto si ya se cargó todo; "20+" si hay más páginas.
export function countLabel(list: FeedList): string | null {
  return list.state.status === "success"
    ? `${list.state.data.length}${list.hasMore ? "+" : ""}`
    : null;
}

type FeedPaneProps = {
  listRef: RefObject<FlatList<Gig> | null>;
  list: FeedList;
  active: boolean; // ¿es la que se ve?
  label: string | null; // la categoría, o null para "All"
  top: ReactElement; // saludo, lo pendiente y chips
  extra: ReactElement | null; // "New today" (solo en "All")
  columns: number;
  topInset: number;
  renderItem: ListRenderItem<Gig>;
  onRefreshHeader: () => void;
  onCompactChange: (compact: boolean) => void;
  onPost: () => void;
};

export function FeedPane({
  listRef,
  list,
  active,
  label,
  top,
  extra,
  columns,
  topInset,
  renderItem,
  onRefreshHeader,
  onCompactChange,
  onPost,
}: FeedPaneProps) {
  // Medidas del encabezado en REFS, no en estado: guardarlas no redibuja
  // nada; quien las necesita (getItemLayout, onScroll) las lee en el momento.
  const headerHeight = useRef(0);
  const sectionBottom = useRef(0);

  // "Momentum guard" (Lists II): onEndReached solo cuenta después de que el usuario
  // desliza. Evita que la lista pida páginas sola al montarse.
  const endReachedLocked = useRef(true);

  const gigs = list.state.status === "success" ? list.state.data : NO_GIGS;

  // O(1): la posición de la fila N se calcula, no se mide (Lists II). Con
  // varias columnas, "index" es el de la FILA, y todas las filas miden lo mismo.
  const getItemLayout = useCallback(
    (_data: unknown, index: number) => ({
      length: ROW_HEIGHT,
      offset: headerHeight.current + ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  const onHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    headerHeight.current = event.nativeEvent.layout.height;
  }, []);

  // Dónde termina el título de la lista dentro del encabezado.
  const onSectionLayout = useCallback((event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    sectionBottom.current = y + height;
  }, []);

  // Solo la lista que se VE manda la barra compacta, y solo al CRUZAR el
  // límite (un booleano): no hay un render por cada pixel de scroll.
  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!active || sectionBottom.current === 0) return;
      const threshold = sectionBottom.current - topInset - COMPACT_BAR_HEIGHT;
      onCompactChange(event.nativeEvent.contentOffset.y > threshold);
    },
    [active, topInset, onCompactChange],
  );

  const unlockEndReached = useCallback(() => {
    endReachedLocked.current = false;
  }, []);

  const { loadMore, refresh } = list;
  const onEndReached = useCallback(() => {
    if (endReachedLocked.current) return;
    endReachedLocked.current = true; // una sola carga por deslizamiento
    loadMore();
  }, [loadMore]);

  // Deslizar para actualizar: la lista Y lo pendiente de arriba.
  const onRefresh = useCallback(() => {
    onRefreshHeader();
    void refresh();
  }, [onRefreshHeader, refresh]);

  const title = label ? `${label} gigs` : "All open gigs";
  const openCount = countLabel(list);

  // Encabezado DENTRO de la lista: se desplaza con ella, sin ScrollView alrededor (Lists II).
  const listHeader = (
    <View
      style={[styles.header, { paddingTop: topInset + spacing.lg }]}
      onLayout={onHeaderLayout}
    >
      {top}
      {extra}
      <View
        style={[styles.sectionRow, styles.padded]}
        onLayout={onSectionLayout}
      >
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        {openCount ? (
          <Text style={styles.sectionCount}>{openCount}</Text>
        ) : null}
      </View>

      {list.notice ? (
        <Notice icon="cloud-offline-outline" text={list.notice} />
      ) : null}
    </View>
  );

  const emptyContent = feedEmptyContent(list, label, onPost);
  const footer = feedFooter(list, gigs.length);

  return (
    // La lista que no se ve: transparente, sin toques y oculta para el lector
    // de pantalla, pero VIVA (sus tarjetas no se destruyen). Se usa opacidad y
    // no display: "none" para que conserve su tamaño y su virtualización.
    <View
      style={[StyleSheet.absoluteFill, !active && styles.paneHidden]}
      pointerEvents={active ? "auto" : "none"}
      importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      accessibilityElementsHidden={!active}
    >
      <FlatList
        ref={listRef}
        data={gigs}
        numColumns={columns}
        columnWrapperStyle={styles.columns}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyContent}
        ListFooterComponent={footer}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={list.refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressViewOffset={topInset} // el indicador aparece debajo de la barra de estado
          />
        }
        onScroll={onScroll}
        scrollEventThrottle={16}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        onScrollBeginDrag={unlockEndReached}
        onMomentumScrollBegin={unlockEndReached}
        // Ajuste de virtualización (Lists II, perfil "Tuned Budget Android"):
        // Con numColumns, estos números cuentan FILAS, no tarjetas. El
        // encabezado es alto (saludo, chips, carrusel): al abrir solo se ven 1
        // o 2 filas, y crear tarjetas es lo más caro de la lista.
        initialNumToRender={2} // 2 filas = 4 tarjetas: lo que se ve primero
        maxToRenderPerBatch={2} // el resto llega en lotes chicos, sin trabar
        windowSize={5} // 2 pantallas arriba y 2 abajo: memoria acotada
        removeClippedSubviews
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // El espacio final deja ver la última fila completa por encima del botón flotante.
  content: {
    paddingBottom: FAB_CLEARANCE,
  },
  header: {
    gap: 20,
    paddingBottom: spacing.lg,
  },
  padded: {
    paddingHorizontal: spacing.xl,
  },
  paneHidden: {
    opacity: 0,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 21,
    letterSpacing: -0.3,
    color: colors.text,
  },
  sectionCount: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
  // Margen exterior: sumado al de cada celda, da xl a los lados.
  columns: {
    paddingHorizontal: spacing.xl - COLUMN_GAP / 2,
  },
});
