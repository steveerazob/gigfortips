import { PendingGigCard } from "@/components/PendingGigCard";
import type { PendingGig } from "@/domain/entities/PendingGig";
import { colors, fonts, spacing, typography } from "@/ui/theme";
import { StyleSheet, Text, View } from "react-native";

// Lo que el servidor todavía no tiene (profesor, laboratorio 10.3).
export function PendingSection({
  pending,
  categoryLabel,
  onDiscard,
}: {
  pending: PendingGig[];
  categoryLabel: (id: string) => string;
  onDiscard: (opId: string) => void;
}) {
  if (pending.length === 0) return null;
  return (
    <View style={styles.pending}>
      <Text style={styles.sectionLabel}>Waiting to post · {pending.length}</Text>
      {pending.map((item) => (
        <PendingGigCard
          key={item.opId}
          item={item}
          categoryLabel={categoryLabel(item.input.category)}
          onDiscard={onDiscard}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pending: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  sectionLabel: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
});
