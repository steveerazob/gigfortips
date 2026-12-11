import { brand } from "@/ui/theme";
import LottieView from "lottie-react-native";
import { useCallback, useEffect, useRef } from "react";
import { AccessibilityInfo, StyleSheet } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";

// El maletín dorado que se llena y brilla (Lottie). El archivo no trae fondo:
// el azul lo pone la app, el MISMO del splash nativo y de Login, así el paso
// de uno a otro no se nota.
const SPLASH = require("../../assets/animations/splash-briefcase.json");

// La animación dura 2 s; a 1.5× son ~1.3 s: se alcanza a ver el brillo y no
// hace esperar en cada arranque.
const SPEED = 1.5;

// Pase lo que pase (la animación falla, el teléfono está lento), la app
// nunca se queda detrás del splash más de esto.
const MAX_MS = 3000;

type Props = {
  start: boolean; // la app ya está lista (fuentes, sesión y bloqueo)
  onDone: () => void;
};

// La capa del splash animado, encima de TODO. Mientras la app carga, solo se
// ve el azul (igual que el splash nativo). Cuando está lista, el maletín
// aparece, brilla, y la capa se desvanece para mostrar la app.
// Con "Reducir movimiento" activado no se anima: se pasa directo a la app.
export function AnimatedSplash({ start, onDone }: Props) {
  const lottie = useRef<LottieView>(null);
  const finished = useRef(false);

  // Una sola vez, venga de donde venga (fin, error, tiempo máximo).
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    if (!start) return;
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) finish();
      else lottie.current?.play();
    });
    const timer = setTimeout(finish, MAX_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [start, finish]);

  return (
    <Animated.View
      exiting={FadeOut.duration(250)}
      style={styles.cover}
      accessible
      accessibilityLabel="GigForTips is starting"
    >
      <LottieView
        ref={lottie}
        source={SPLASH}
        autoPlay={false}
        loop={false}
        speed={SPEED}
        resizeMode="contain"
        onAnimationFinish={(isCancelled) => {
          if (!isCancelled) finish();
        }}
        onAnimationFailure={finish}
        style={styles.animation}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Encima de todo, y bloquea los toques mientras se ve.
  cover: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: brand.navyDeep,
    zIndex: 100,
    elevation: 100,
  },
  animation: {
    flex: 1,
  },
});
