import { CategoryCover } from "@/components/CategoryCover";
import { type NextStep } from "@/presentation/viewmodels/useHomeHeaderViewModel";
import { colors, fonts, spacing } from "@/ui/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function NextStepCard({
  step,
  onPress,
}: {
  step: NextStep;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${step.title}. ${step.gig.title}. ${step.eyebrow}.`}
      style={({ pressed }) => [styles.nextCard, pressed && styles.cardPressed]}
    >
      <View style={styles.nextText}>
        <Text style={styles.nextEyebrow} numberOfLines={1}>
          {step.eyebrow}
        </Text>
        <Text style={styles.nextTitle}>{step.title}</Text>
        <Text style={styles.nextBody} numberOfLines={1}>
          {step.gig.title} ›
        </Text>
      </View>
      <View style={styles.nextCoverRing}>
        <CategoryCover
          category={step.gig.category}
          height={68}
          width={68}
          radius={16}
          iconSize={28}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nextCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginHorizontal: spacing.xl,
    paddingVertical: 14,
    paddingLeft: spacing.lg,
    paddingRight: 14,
    borderRadius: 22,
    backgroundColor: colors.warm,
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  nextText: {
    flex: 1,
    gap: 3,
  },
  nextEyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
  },
  nextTitle: {
    fontFamily: fonts.bold,
    fontSize: 17,
    letterSpacing: -0.2,
    color: colors.text,
  },
  nextBody: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  nextCoverRing: {
    borderRadius: 19,
    borderWidth: 3,
    borderColor: colors.surface,
  },
});
