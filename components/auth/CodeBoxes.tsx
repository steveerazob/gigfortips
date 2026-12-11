import { VERIFICATION_CODE_LENGTH } from "@/domain/entities/EmailVerification";
import { brand, colors, fonts, spacing } from "@/ui/theme";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolateColor,
  Keyframe,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const BOX_INDEXES = Array.from(
  { length: VERIFICATION_CODE_LENGTH },
  (_, i) => i,
);

// El dígito "cae" en su casilla: pequeño → un poco grande → su tamaño.
const DIGIT_POP = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  60: { opacity: 1, transform: [{ scale: 1.12 }] },
  100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.out(Easing.quad),
  },
}).duration(180);

// La ola dorada al acertar: casilla por casilla, de izquierda a derecha.
const WAVE_STEP_MS = 55;

// Las casillas sobre la foto: blanco translúcido; doradas al acertar.
const BOX_BORDER = "rgba(255, 255, 255, 0.24)";
const BOX_FILL = "rgba(255, 255, 255, 0.08)";
const LIT_FILL = "rgba(227, 199, 122, 0.22)"; // brand.goldBright, translúcido

// ¿Esta casilla es la que se escribe ahora? Con el código completo, la última.
function isActiveBox(index: number, length: number): boolean {
  return (
    index === length ||
    (index === VERIFICATION_CODE_LENGTH - 1 &&
      length === VERIFICATION_CODE_LENGTH)
  );
}

// El cursor dorado que parpadea en la casilla activa. Es el único bucle de
// estas pantallas, y solo existe mientras se ve (se detiene al desmontarse).
function Caret() {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0, { duration: 500 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.caret, style]} />;
}

function CodeBox({
  index,
  digit,
  active,
  error,
  success,
}: {
  index: number;
  digit: string;
  active: boolean;
  error: boolean;
  success: boolean;
}) {
  // 0 → 1 cuando el código es correcto: la casilla se vuelve dorada.
  const lit = useSharedValue(0);
  useEffect(() => {
    lit.value = success
      ? withDelay(index * WAVE_STEP_MS, withTiming(1, { duration: 220 }))
      : 0;
  }, [success, index, lit]);

  // El borde de reposo depende del estado (error > activa > normal); el
  // animado manda sobre los estilos fijos, así que se decide aquí adentro.
  let rest = BOX_BORDER;
  if (active) rest = brand.goldBright;
  if (error) rest = brand.coralSoft;
  // Sin lista de dependencias: en el teléfono Reanimated ya nota solo cuando
  // cambia "rest" (la lista es solo para web, y avisa si se pasa).
  const glow = useAnimatedStyle(() => ({
    borderColor: interpolateColor(lit.value, [0, 1], [rest, brand.goldBright]),
    backgroundColor: interpolateColor(lit.value, [0, 1], [BOX_FILL, LIT_FILL]),
  }));

  return (
    <Animated.View
      style={[styles.box, active && !success && styles.boxActive, glow]}
    >
      {digit ? (
        // key: un dígito nuevo es un texto nuevo, y "entering" lo hace caer.
        <Animated.Text key={digit} entering={DIGIT_POP} style={styles.digit}>
          {digit}
        </Animated.Text>
      ) : active && !success ? (
        <Caret />
      ) : null}
    </Animated.View>
  );
}

// Seis casillas para VER el código; UNA caja de texto encima para escribirlo.
// Tocar cualquier casilla la enfoca, porque está encima. Así funcionan pegar,
// el autocompletado y TalkBack. Lo usan Verify y Forgot password.
export function CodeBoxes({
  code,
  onChangeCode,
  error,
  editable,
  accessibilityLabel,
  success = false,
}: {
  code: string;
  onChangeCode: (value: string) => void;
  error: boolean;
  editable: boolean;
  accessibilityLabel: string;
  success?: boolean; // el código fue correcto: ola dorada
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.boxes}>
      {BOX_INDEXES.map((i) => (
        <View
          key={i}
          style={styles.slot}
          importantForAccessibility="no-hide-descendants"
        >
          <CodeBox
            index={i}
            digit={code.at(i) ?? ""}
            active={focused && isActiveBox(i, code.length)}
            error={error}
            success={success}
          />
        </View>
      ))}
      <TextInput
        value={code}
        onChangeText={onChangeCode}
        autoFocus
        editable={editable}
        keyboardType="number-pad"
        maxLength={VERIFICATION_CODE_LENGTH}
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
        caretHidden
        disableFullscreenUI
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Enter the 6 digits from the email"
        style={styles.hiddenInput}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  boxes: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
  },
  slot: {
    flex: 1,
    maxWidth: 52,
  },
  box: {
    height: 60,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: {
    borderWidth: 2,
  },
  digit: {
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.surface,
    fontVariant: ["tabular-nums"],
  },
  caret: {
    width: 2,
    height: 26,
    borderRadius: 1,
    backgroundColor: brand.goldBright,
  },
  // Encima de las casillas, invisible: recibe los toques y el teclado.
  hiddenInput: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0,
  },
});
