import { brand } from "@/ui/theme";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SIZE = 76;
// La palomita dentro de un cuadro de 48 × 48. Su largo (~40) es lo que se
// "dibuja": el trazo empieza oculto y se va mostrando.
const CHECK = "M13 25 L21 33 L36 16";
const CHECK_LENGTH = 40;

// Un círculo dorado que aparece con un rebote y una palomita que se dibuja
// sola. Corre en el hilo de la UI (Reanimated). Con "Reducir movimiento"
// activo, Reanimated termina las animaciones al instante: se ve el resultado,
// sin movimiento.
export function DrawnCheck() {
  const disc = useSharedValue(0);
  const stroke = useSharedValue(0);

  useEffect(() => {
    disc.value = withSpring(1, { damping: 12, stiffness: 180, mass: 0.7 });
    stroke.value = withDelay(
      180,
      withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }),
    );
  }, [disc, stroke]);

  const discStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, disc.value * 1.5),
    transform: [{ scale: 0.5 + disc.value * 0.5 }],
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - stroke.value),
  }));

  return (
    <Animated.View
      style={[styles.disc, discStyle]}
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.inner}>
        <Svg width={48} height={48} viewBox="0 0 48 48">
          <AnimatedPath
            d={CHECK}
            stroke={brand.navyDeep}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={CHECK_LENGTH}
            animatedProps={checkProps}
          />
        </Svg>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  disc: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: brand.goldBright,
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    width: 48,
    height: 48,
  },
});
