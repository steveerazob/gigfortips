import { DrawnCheck } from "@/components/feedback/DrawnCheck";
import { PrimaryButton } from "@/components/PrimaryButton";
import { RatingForm } from "@/components/RatingForm";
import { StarRating } from "@/components/StarRating";
import {
  useCelebrationStore,
  type Celebration,
} from "@/presentation/celebration/celebrationStore";
import { firstName, formatMoney } from "@/ui/format";
import { brand, colors, fonts, spacing, typography } from "@/ui/theme";
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HIDDEN_OFFSET = 420; // la hoja empieza (y termina) por debajo de la pantalla
const CLOSE_MS = 220;

// Lo que dice la hoja según el momento. Todo sale de la respuesta del
// servidor: no se inventa nada.
function copyFor(moment: Celebration) {
  const { gig } = moment;
  const tip = formatMoney(gig.priceCents);
  if (moment.kind === "accepted") {
    return {
      eyebrow: "You're on it",
      title: "Gig accepted",
      body: `Agree on when and where with ${firstName(gig.ownerName)}. The ${tip} tip is theirs to give when it's done.`,
    };
  }
  const worker = gig.workerName ?? "The student";
  return {
    eyebrow: "All done",
    title: "Gig complete",
    body: `${worker} finished "${gig.title}". Thank them and settle the ${tip} tip.`,
  };
}

// El momento de éxito (patrón de Airbnb al confirmar una reserva): sube una
// hoja con una palomita que se dibuja, el resumen humano y el siguiente paso.
// Solo aparece cuando el SERVIDOR confirmó: sin red, nada pasó todavía.
export function SuccessSheet() {
  const current = useCelebrationStore((s) => s.current);
  const dismiss = useCelebrationStore((s) => s.dismiss);
  // Lo que se dibuja: se queda mientras la hoja baja, aunque el store ya no lo tenga.
  const [shown, setShown] = useState<Celebration | null>(null);
  // Calificar dentro de la hoja: la nota guardada (final), si ya la diste.
  const [savedStars, setSavedStars] = useState<number | null>(null);
  const [ratingNote, setRatingNote] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const offset = useSharedValue(HIDDEN_OFFSET);
  const scrim = useSharedValue(0);

  useEffect(() => {
    if (!current) return;
    setShown(current);
    setSavedStars(null);
    setRatingNote(null);
    offset.value = HIDDEN_OFFSET;
    scrim.value = 0;
    offset.value = withSpring(0, { damping: 22, stiffness: 220, mass: 0.8 });
    scrim.value = withTiming(1, { duration: 200 });
  }, [current, offset, scrim]);

  // Cerrar: la hoja baja, y al terminar se quita del árbol.
  function close() {
    scrim.value = withTiming(0, { duration: CLOSE_MS - 40 });
    offset.value = withTiming(HIDDEN_OFFSET, { duration: CLOSE_MS });
    setTimeout(() => {
      setShown(null);
      dismiss();
    }, CLOSE_MS);
  }

  // true = guardada. Si no, el formulario se queda para volver a enviar.
  async function rate(value: number): Promise<boolean> {
    const rating = shown?.rating;
    if (!rating) return false;
    setRatingNote(null);
    const saved = await rating.onRate(value);
    if (saved) setSavedStars(value);
    setRatingNote(
      saved
        ? `Thanks! ${rating.rateeName} will see it in their reputation.`
        : "Couldn't save it. Try again, or rate from the gig later.",
    );
    return saved;
  }

  function runAction() {
    const action = shown?.action;
    close();
    action?.run();
  }

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));

  if (!shown) return null;
  const copy = copyFor(shown);

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={close} // botón "atrás" de Android
    >
      <Animated.View style={[styles.scrim, scrimStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + spacing.xl },
          sheetStyle,
        ]}
        accessibilityViewIsModal
      >
        <View style={styles.handle} />
        <DrawnCheck key={shown.id} />
        <Text style={styles.eyebrow}>{copy.eyebrow}</Text>
        <Text
          style={styles.title}
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
        >
          {copy.title}
        </Text>
        <Text style={styles.body}>{copy.body}</Text>

        {shown.rating ? (
          <View style={styles.rating}>
            <Text style={styles.ratingPrompt}>
              How was working with {shown.rating.rateeName}?
            </Text>
            {savedStars !== null ? (
              <StarRating
                value={savedStars}
                label={`You rated ${shown.rating.rateeName}`}
                celebrate
              />
            ) : (
              <RatingForm rateeName={shown.rating.rateeName} onSubmit={rate} />
            )}
            {ratingNote ? (
              <Text style={styles.ratingNote} accessibilityLiveRegion="polite">
                {ratingNote}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.actions}>
          {shown.action ? (
            <>
              <PrimaryButton
                title={shown.action.label}
                variant="gold"
                trailingIcon="mail-outline"
                onPress={runAction}
              />
              <Pressable
                onPress={close}
                accessibilityRole="button"
                hitSlop={spacing.sm}
                style={styles.secondary}
              >
                <Text style={styles.secondaryText}>Done</Text>
              </Pressable>
            </>
          ) : (
            <PrimaryButton title="Done" variant="gold" onPress={close} />
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: brand.scrimLight,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    marginTop: spacing.lg,
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: brand.goldInk,
  },
  title: {
    ...typography.title,
    color: colors.text,
    textAlign: "center",
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
    maxWidth: 420,
  },
  rating: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 20,
    backgroundColor: colors.warm,
  },
  ratingPrompt: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.text,
  },
  ratingNote: {
    ...typography.caption,
    color: colors.warmInk,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  actions: {
    alignSelf: "stretch",
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  secondary: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    ...typography.subheading,
    color: colors.primary,
  },
});
