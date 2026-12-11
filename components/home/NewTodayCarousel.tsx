import { GigCarouselCard } from "@/components/GigCarouselCard";
import type { Gig } from "@/domain/entities/Gig";
import { colors, fonts, spacing } from "@/ui/theme";
import { ScrollView, StyleSheet, Text, View } from "react-native";

type Props = {
  gigs: Gig[];
  categoryLabel: (categoryId: string) => string;
  onOpen: (id: string) => void;
  onPrefetch: (id: string) => void;
};

// "New today": carrusel horizontal, como las secciones de Airbnb.
// Es de TODO el campus: solo vive en la lista "All".
export function NewTodayCarousel({
  gigs,
  categoryLabel,
  onOpen,
  onPrefetch,
}: Props) {
  return (
    <View style={styles.newToday}>
      <Text
        style={[styles.sectionTitle, styles.padded]}
        accessibilityRole="header"
      >
        New today
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
      >
        {gigs.map((gig) => (
          <GigCarouselCard
            key={gig.id}
            gig={gig}
            categoryLabel={categoryLabel(gig.category)}
            onPress={onOpen}
            onPressIn={onPrefetch}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  padded: {
    paddingHorizontal: spacing.xl,
  },
  // ---- Secciones ----
  newToday: {
    gap: 14,
  },
  carousel: {
    gap: 14,
    paddingHorizontal: spacing.xl,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 21,
    letterSpacing: -0.3,
    color: colors.text,
  },
});
