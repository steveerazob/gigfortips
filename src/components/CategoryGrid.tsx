import type { GigCategory } from "@/domain/entities/Gig";
import { categoryStyle } from "@/ui/categoryStyle";
import { brand, colors, fonts, radius, shadows, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  categories: GigCategory[];
  selected: string | null;
  onSelect: (categoryId: string) => void;
};

const SKELETON_KEYS = [0, 1, 2, 3, 4, 5];

// Elegir UNA categoría al publicar: todas a la vista en una cuadrícula de 3,
// en vez de chips que se cortan y obligan a adivinar que hay más (Kaur cap. 7).
// Para un lector de pantalla es un grupo de opciones con una marcada.
export function CategoryGrid({ categories, selected, onSelect }: Props) {
  // Primera vez sin red: todavía no hay categorías en la caché.
  if (categories.length === 0) {
    return (
      <View
        style={styles.grid}
        accessible
        accessibilityLabel="Loading categories"
      >
        {SKELETON_KEYS.map((key) => (
          <View key={key} style={[styles.tile, styles.skeleton]} />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.grid} accessibilityRole="radiogroup">
      {categories.map((category) => (
        <Tile
          key={category.id}
          category={category}
          active={selected === category.id}
          onPress={() => onSelect(category.id)}
        />
      ))}
    </View>
  );
}

function Tile({
  category,
  active,
  onPress,
}: {
  category: GigCategory;
  active: boolean;
  onPress: () => void;
}) {
  const look = categoryStyle(category.id);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      accessibilityLabel={category.label}
      android_ripple={{ color: colors.skeleton }}
      style={({ pressed }) => [
        styles.tile,
        active && styles.tileActive,
        pressed && styles.pressed,
      ]}
    >
      {/* El círculo usa el color de la categoría (el mismo de su tarjeta en el feed) */}
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: active ? "rgba(255,255,255,0.12)" : look.tint },
        ]}
      >
        <Ionicons
          name={look.icon}
          size={22}
          color={active ? brand.goldBright : look.ink}
        />
      </View>
      <Text
        style={[styles.label, active && styles.labelActive]}
        numberOfLines={2}
        maxFontSizeMultiplier={1.3}
      >
        {category.label}
      </Text>
      {active ? (
        <View style={styles.check}>
          <Ionicons name="checkmark" size={12} color={brand.navy} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  // 3 por fila: cada una ~30% y crecen para llenar el espacio que dejan los huecos.
  tile: {
    flexBasis: "30%",
    flexGrow: 1,
    minHeight: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden", // el ripple no se sale de las esquinas
    ...shadows.card,
  },
  tileActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  skeleton: {
    backgroundColor: colors.skeleton,
    borderColor: colors.skeleton,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 17,
    color: colors.text,
    textAlign: "center",
  },
  labelActive: {
    color: brand.ivory,
  },
  check: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: brand.goldBright,
    alignItems: "center",
    justifyContent: "center",
  },
});
