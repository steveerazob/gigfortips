import { RatingForm } from "@/components/RatingForm";
import { StarRating } from "@/components/StarRating";
import type { GigRatingView } from "@/presentation/viewmodels/useGigRating";
import { colors, fonts, spacing, typography } from "@/ui/theme";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

// "Rate Edward": cierra el ciclo publicar → aceptar → hecho → calificar.
// Antes de calificar: elegir y enviar. Después: la nota queda a la vista, sin
// poder cambiarla (la calificación es final).
export function GigRatingSection({ rating }: { rating: GigRatingView }) {
  const rated = rating.savedStars !== null;
  // ¿Se calificó AQUÍ, ahora? Entonces las estrellas festejan. Al abrir un gig
  // ya calificado no hay festejo: solo se muestra la nota.
  const [openedUnrated] = useState(!rated);
  return (
    <View style={styles.box}>
      <Text style={styles.title} accessibilityRole="header">
        {rated ? `You rated ${rating.rateeName}` : `Rate ${rating.rateeName}`}
      </Text>
      <Text style={styles.hint}>
        {rated
          ? "Ratings are final, so they stay fair for everyone."
          : rating.hint}
      </Text>
      {rated ? (
        <StarRating
          value={rating.savedStars}
          label={`You rated ${rating.rateeName}`}
          celebrate={openedUnrated}
        />
      ) : (
        <RatingForm rateeName={rating.rateeName} onSubmit={rating.submit} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: 20,
    backgroundColor: colors.warm,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.text,
    textAlign: "center",
  },
  hint: {
    ...typography.caption,
    color: colors.warmInk,
    textAlign: "center",
    marginBottom: spacing.xs,
  },
});
