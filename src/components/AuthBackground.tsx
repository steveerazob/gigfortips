import { brand } from "@/ui/theme";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import {
    Image,
    StyleSheet,
    View,
    type ImageSourcePropType,
} from "react-native";
import Svg, { Path } from "react-native-svg";

type Props = {
  children: ReactNode;
  photo?: ImageSourcePropType; // opcional: sin foto, solo degradado
};

const PHOTO_SCRIM = [
  brand.scrimLight,
  brand.scrimStrong,
  brand.navyDeep,
] as const;
const PLAIN_GRADIENT = [brand.navy, brand.navyDeep, brand.navyAbyss] as const;
const STOPS = [0, 0.45, 1] as const;

export function AuthBackground({ children, photo }: Props) {
  return (
    <View style={styles.fill}>
      {/* Capa 1: la foto, si hay, ocupando toda la pantalla */}
      {photo ? (
        <Image
          source={photo}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessible={false}
        />
      ) : null}

      {/* Capa 2: degradado (o capa oscura sobre la foto) para que el texto se lea */}
      <LinearGradient
        colors={photo ? PHOTO_SCRIM : PLAIN_GRADIENT}
        locations={STOPS}
        style={StyleSheet.absoluteFill}
      />

      {/* Capa 3: la curva dorada, solo sin foto (con foto, la foto ya da profundidad) */}
      {photo ? null : (
        <View style={styles.arc} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 200 200">
            <Path
              d="M0 200 C 60 130, 130 95, 200 88"
              stroke={brand.gold}
              strokeWidth={1.5}
              strokeOpacity={0.55}
              fill="none"
            />
          </Svg>
        </View>
      )}

      {/* Capa 4: el contenido de la pantalla */}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: brand.navyDeep, // se ve mientras carga la foto
  },
  arc: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 240,
    height: 240,
  },
  content: { flex: 1 },
});
