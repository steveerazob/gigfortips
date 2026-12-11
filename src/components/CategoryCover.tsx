import { categoryStyle } from "@/ui/categoryStyle";
import { colors, fonts, shadows } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import {
    StyleSheet,
    Text,
    View,
    type DimensionValue,
    type StyleProp,
    type ViewStyle,
} from "react-native";

type Props = {
  category: string;
  height: number;
  width?: DimensionValue; // por defecto, todo el ancho disponible
  radius?: number;
  iconSize?: number;
  badge?: string | null; // píldora arriba a la izquierda: "New today", "Yours"
  price?: string | null; // píldora abajo a la derecha: "$15"
  style?: StyleProp<ViewStyle>;
};

// La "foto" de un gig mientras no hay fotos: el color suave de su categoría,
// su ícono al centro y el MISMO ícono, grande y casi transparente, como
// textura en la esquina. Cuando lleguen las fotos, ocupan este mismo lugar.
function CategoryCoverBase({
  category,
  height,
  width = "100%",
  radius = 18,
  iconSize = 44,
  badge,
  price,
  style,
}: Props) {
  const look = categoryStyle(category);
  const watermark = Math.round(height * 0.95);

  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.cover,
        { width, height, borderRadius: radius, backgroundColor: look.tint },
        style,
      ]}
    >
      <View style={styles.watermark}>
        <Ionicons name={look.icon} size={watermark} color={look.ink} />
      </View>
      <Ionicons name={look.icon} size={iconSize} color={look.ink} />
      {badge ? (
        <View style={[styles.pill, styles.badge]}>
          <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
            {badge}
          </Text>
        </View>
      ) : null}
      {price ? (
        <View style={[styles.pill, styles.price]}>
          <Text style={styles.priceText} maxFontSizeMultiplier={1.2}>
            {price}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export const CategoryCover = memo(CategoryCoverBase);

const styles = StyleSheet.create({
  cover: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  watermark: {
    position: "absolute",
    right: -26,
    bottom: -30,
    opacity: 0.1,
    transform: [{ rotate: "-12deg" }],
  },
  pill: {
    position: "absolute",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.surface,
    ...shadows.float,
  },
  badge: {
    left: 10,
    top: 10,
  },
  price: {
    right: 10,
    bottom: 10,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.text,
  },
  priceText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.money,
  },
});
