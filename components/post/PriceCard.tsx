import { FieldError } from "@/components/post/FormParts";
import { QuickPrices } from "@/components/post/QuickPrices";
import {
  colors,
  fonts,
  radius,
  shadows,
  spacing,
  typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useState, type ComponentProps } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

// El monto "rueda" al cambiar con − / + o con un precio rápido: el nuevo
// entra desde abajo si sube y desde arriba si baja (como un contador).
// Al ESCRIBIR no rueda: cada tecla movería el número y estorbaría.
const ROLL_MS = 180;
const ROLL_UP = FadeInUp.duration(ROLL_MS);
const ROLL_DOWN = FadeInDown.duration(ROLL_MS);

type IconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  price: string; // lo que se escribió
  amountLabel: string; // lo que se dibuja en grande
  priceCents: number | null; // el precio válido, o null
  priceValid: boolean;
  canDecrease: boolean;
  canIncrease: boolean;
  error?: string;
  focused: boolean;
  onChangePrice: (value: string) => void;
  onStep: (delta: 1 | -1) => void;
  onChoose: (dollars: number) => void;
  onFocus: () => void;
  onBlur: () => void;
};

// El precio, el protagonista del formulario: − / +, el monto en grande (tocar
// para escribir otro) y precios rápidos.
export function PriceCard({
  price,
  amountLabel,
  priceCents,
  priceValid,
  canDecrease,
  canIncrease,
  error,
  focused,
  onChangePrice,
  onStep,
  onChoose,
  onFocus,
  onBlur,
}: Props) {
  // Hacia dónde rodó el último cambio: 1 sube, -1 baja, 0 = se escribió.
  const [roll, setRoll] = useState<1 | -1 | 0>(0);

  function step(delta: 1 | -1) {
    setRoll(delta);
    onStep(delta);
  }

  function choose(dollars: number) {
    const current = priceCents ?? 0;
    setRoll(dollars * 100 >= current ? 1 : -1);
    onChoose(dollars);
  }

  function type(value: string) {
    setRoll(0);
    onChangePrice(value);
  }

  let entering: typeof ROLL_UP | undefined;
  if (roll === 1) entering = ROLL_UP;
  else if (roll === -1) entering = ROLL_DOWN;

  return (
    <View style={styles.priceCard}>
      <View style={styles.stepperRow}>
        <StepButton
          icon="remove"
          label="Lower the price by one dollar"
          disabled={!canDecrease}
          onPress={() => step(-1)}
        />
        {/* El monto se DIBUJA como texto (sin espacios raros) y un campo
            invisible encima recibe el teclado: toca para escribir otro. */}
        <View
          style={[
            styles.amountBox,
            focused && styles.amountBoxFocused,
          ]}
        >
          {/* key: un monto nuevo es un texto nuevo, y "entering" lo hace rodar */}
          <Animated.Text
            key={amountLabel}
            entering={entering}
            style={[
              styles.amountText,
              !priceValid && styles.amountInvalid,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            importantForAccessibility="no"
            accessibilityElementsHidden
          >
            {amountLabel}
          </Animated.Text>
          <TextInput
            value={price}
            onChangeText={type}
            keyboardType="decimal-pad"
            maxLength={6}
            caretHidden
            disableFullscreenUI
            onFocus={onFocus}
            onBlur={onBlur}
            accessibilityLabel={`Price, ${amountLabel}`}
            accessibilityHint="Type a different amount"
            style={styles.hiddenInput}
          />
        </View>
        <StepButton
          icon="add"
          label="Raise the price by one dollar"
          disabled={!canIncrease}
          onPress={() => step(1)}
        />
      </View>

      {error ? (
        <FieldError text={error} centered />
      ) : (
        <Text style={[styles.hint, styles.centered]}>
          Tap the amount to type it · $1 to $100
        </Text>
      )}

      <QuickPrices priceCents={priceCents} onChoose={choose} />
    </View>
  );
}

// Botón redondo − / +: 48 de diámetro, cómodo para el pulgar.
export function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.stepButton,
        disabled && styles.stepButtonDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hint: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
  },
  centered: {
    textAlign: "center",
  },
  // ---- 3. Precio ----
  priceCard: {
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: 20,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  amountBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 72,
    borderRadius: radius.button,
    overflow: "hidden", // el número que rueda no se sale de la caja
  },
  amountBoxFocused: {
    backgroundColor: colors.moneySoft,
  },
  amountText: {
    fontVariant: ["tabular-nums"], // dígitos del mismo ancho: el número no tiembla al cambiar
    fontFamily: fonts.bold,
    fontSize: 52,
    lineHeight: 62,
    color: colors.money,
    letterSpacing: -1,
  },
  amountInvalid: {
    color: colors.danger,
  },
  hiddenInput: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0,
  },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surface,
  },
  stepButtonDisabled: {
    opacity: 0.35,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
});
