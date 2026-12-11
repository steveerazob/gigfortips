import { PressableScale } from "@/components/PressableScale";
import type { GigCategory } from "@/domain/entities/Gig";
import { categoryStyle } from "@/ui/categoryStyle";
import { colors, fonts, radius, shadows, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
    type ComponentProps,
} from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    type ScrollViewInstance,
} from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  categories: GigCategory[];
  selected: string | null; // null = "All"
  onSelect: (categoryId: string | null) => void;
  includeAll?: boolean; // false en el formulario: un gig tiene UNA categoría
  // Home tiene dos filas de chips (una por lista viva, ver useFeedViewModel).
  // Se mueven JUNTAS: ver ChipRowSync.
  sync?: ChipRowSync;
  visible?: boolean;
};

// Las dos filas de chips de Home se mueven juntas EN TODO MOMENTO: cuando
// deslizas la fila que se ve, la escondida se mueve igual (sigue con tamaño,
// porque está transparente, no con display: "none"). Así, al cambiar de lista,
// la fila que aparece YA está en el mismo lugar: no hay ningún salto.
export type ChipRowSync = {
  x: number; // dónde está la fila ahora
  rows: Set<ScrollViewInstance>;
};

export function createChipRowSync(): ChipRowSync {
  return { x: 0, rows: new Set() };
}

// Filtros de categoría con ícono. Sin borde, con una sombra suave; el elegido
// lleva un contorno oscuro (como en Airbnb). Limpio sobre fondo blanco.
export function CategoryChips({
  categories,
  selected,
  onSelect,
  includeAll = true,
  sync,
  visible = true,
}: Props) {
  // La fila se anota en el grupo al montarse y se borra al desmontarse.
  const ownRow = useRef<ScrollViewInstance | null>(null);
  const registerRow = useCallback(
    (row: ScrollViewInstance | null) => {
      if (!sync || !row) return;
      ownRow.current = row;
      sync.rows.add(row);
      return () => {
        sync.rows.delete(row);
        ownRow.current = null;
      };
    },
    [sync],
  );

  // Por si el teléfono ignora contentOffset: en cuanto la fila nueva tiene
  // tamaño (antes de verse), se pone en el lugar de la otra. Una sola vez.
  const placed = useRef(false);
  const placeOnce = useCallback(() => {
    if (!sync || placed.current) return;
    placed.current = true;
    if (sync.x > 0) ownRow.current?.scrollTo({ x: sync.x, animated: false });
  }, [sync]);

  // Solo la fila que SE VE manda (la que el usuario desliza). La escondida
  // solo obedece: si también mandara, las dos se empujarían entre sí.
  const visibleRef = useRef(visible);
  visibleRef.current = visible;

  const follow = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!sync || !visibleRef.current) return;
      const x = event.nativeEvent.contentOffset.x;
      sync.x = x;
      for (const row of sync.rows) {
        // A sí misma no: interrumpiría el deslizamiento del usuario.
        if (row !== ownRow.current) row.scrollTo({ x, animated: false });
      }
    },
    [sync],
  );

  // El chip se marca AL INSTANTE, aunque la lista tarde en dibujarse.
  //
  // Por qué: cambiar de categoría puede crear una lista nueva de tarjetas. Si
  // el chip esperara a ese trabajo, el toque se sentiría perdido.
  //
  // Cómo, en dos pasos:
  //  1. "pending" guarda el toque y el chip se pinta YA (un render pequeño).
  //  2. setTimeout(…, 0) deja el cambio de la lista para la siguiente tarea de
  //     JavaScript: primero sale el chip a la pantalla, después la lista.
  // Cuando "selected" (el valor real) llega, el chip pendiente ya no hace falta.
  const [pending, setPending] = useState<string | null | undefined>(undefined);
  const shown = pending !== undefined ? pending : selected;

  useEffect(() => {
    setPending(undefined);
  }, [selected]);

  // Si la pantalla se cierra antes de que corra el cambio, no lo mandamos.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // "shown" en un ref: así "choose" es SIEMPRE la misma función. Si cambiara
  // en cada render, los 7 chips se redibujarían en cada toque; así solo se
  // redibujan los 2 que cambian (el que se apaga y el que se enciende).
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const choose = useCallback((id: string | null) => {
    if (id === shownRef.current) return; // el chip que ya está elegido no hace nada
    setPending(id);
    if (timer.current) clearTimeout(timer.current); // dos toques rápidos: gana el último
    timer.current = setTimeout(() => {
      timer.current = null;
      onSelectRef.current(id);
    }, 0);
  }, []);

  return (
    <ScrollView
      ref={sync ? registerRow : undefined}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      // Una fila que se crea DESPUÉS (la primera vez que eliges una
      // categoría) nace ya en el lugar de la otra.
      contentOffset={sync ? { x: sync.x, y: 0 } : undefined}
      onScroll={sync ? follow : undefined}
      // Al soltar el dedo o terminar el impulso: la posición final exacta.
      onScrollEndDrag={sync ? follow : undefined}
      onMomentumScrollEnd={sync ? follow : undefined}
      onContentSizeChange={sync ? placeOnce : undefined}
      scrollEventThrottle={sync ? 16 : undefined}
    >
      {includeAll ? (
        <Chip
          id={null}
          label="All"
          icon="apps-outline"
          active={shown === null}
          onChoose={choose}
        />
      ) : null}
      {categories.map((category) => (
        <Chip
          key={category.id}
          id={category.id}
          label={category.label}
          icon={categoryStyle(category.id).icon}
          active={shown === category.id}
          onChoose={choose}
        />
      ))}
    </ScrollView>
  );
}

type ChipProps = {
  id: string | null;
  label: string;
  icon: IconName;
  active: boolean;
  onChoose: (id: string | null) => void;
};

// memo: con props iguales (mismo id, mismo "active", la misma onChoose), el
// chip no se vuelve a dibujar.
const Chip = memo(function Chip({
  id,
  label,
  icon,
  active,
  onChoose,
}: ChipProps) {
  // Elegir es una SELECCIÓN: el "clic" más suave del sistema, solo si la
  // elección cambia (tocar el chip que ya está elegido no hace nada).
  return (
    <PressableScale
      onPress={() => onChoose(id)}
      // 40 de alto + 4 arriba y abajo = 48 de área táctil (clase User Inputs)
      hitSlop={{ top: 4, bottom: 4 }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      pressedScale={0.94}
      haptic={active ? "none" : "select"}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Ionicons
        name={icon}
        size={16}
        color={active ? colors.text : colors.textMuted}
      />
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  // Aire arriba y abajo para que la sombra de los chips no se corte.
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.chip,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: colors.surface,
    ...shadows.float,
  },
  chipActive: {
    backgroundColor: colors.soft,
    borderColor: colors.text,
    shadowOpacity: 0,
    elevation: 0,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.textMuted,
  },
  labelActive: {
    fontFamily: fonts.bold,
    color: colors.text,
  },
});
