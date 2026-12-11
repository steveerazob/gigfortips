import { PrimaryButton } from "@/components/PrimaryButton";
import { StarRating } from "@/components/StarRating";
import { colors, spacing, typography } from "@/ui/theme";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  rateeName: string; // "Edward"
  onSubmit: (stars: number) => Promise<boolean>;
};

export function RatingForm({ rateeName, onSubmit }: Props) {
  const [stars, setStars] = useState<number | null>(null);
  const [sending, setSending] = useState(false);

  async function send() {
    if (stars === null || sending) return;
    setSending(true);
    try {
      await onSubmit(stars);
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={styles.form}>
      <StarRating
        value={stars}
        onChange={sending ? undefined : setStars}
        label={`Rate ${rateeName}`}
      />
      {stars !== null ? (
        <View style={styles.send}>
          <PrimaryButton
            title={`Send ${stars} ${stars === 1 ? "star" : "stars"}`}
            trailingIcon="send"
            onPress={() => void send()}
            loading={sending}
          />
          <Text style={styles.final}>
            Ratings are final, so take a second to be fair.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: spacing.sm,
  },
  send: {
    alignSelf: "stretch",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  final: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: "center",
  },
});
