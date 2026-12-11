import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, FadeInUp, Keyframe } from "react-native-reanimated";

// La entrada de las pantallas de acceso, UNA vez al abrir: primero la marca
// (aparece y crece apenas), después cada parte del formulario, una tras otra,
// subiendo un poco. Menos de medio segundo; después no cuesta nada.
// Al volver atrás a una pantalla que sigue montada, no se repite.
// Con "Reducir movimiento", Reanimated la muestra directo.

const STAGGER_MS = 60;
const STEP_MS = 380;

const BRAND = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.92 }] },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.out(Easing.cubic),
  },
}).duration(500);

// step 0 = la marca; 1, 2, 3… = las partes del formulario, en orden.
export function Enter({
  step,
  children,
  style,
}: {
  step: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const entering =
    step === 0
      ? BRAND
      : FadeInUp.delay(120 + step * STAGGER_MS)
          .duration(STEP_MS)
          .easing(Easing.out(Easing.cubic));
  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}
