import { CategoryCover } from "@/components/CategoryCover";
import { PressableScale } from "@/components/PressableScale";
import { UserAvatar } from "@/components/UserAvatar";
import type { Gig } from "@/domain/entities/Gig";
import { formatMoney, timeAgo } from "@/ui/format";
import { colors, fonts } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";

export const CAROUSEL_CARD_WIDTH = 220;
const COVER_HEIGHT = 160;

type Props = {
  gig: Gig;
  categoryLabel: string;
  onPress: (id: string) => void;
  onPressIn?: (id: string) => void;
};

function GigCarouselCardBase({
  gig,
  categoryLabel,
  onPress,
  onPressIn,
}: Props) {
  const price = formatMoney(gig.priceCents);
  const posted = timeAgo(gig.createdAt);

  return (
    <PressableScale
      onPress={() => onPress(gig.id)}
      onPressIn={() => onPressIn?.(gig.id)}
      accessibilityRole="button"
      accessibilityLabel={`${gig.title}. ${categoryLabel}. ${price} tip. Posted by ${gig.ownerName}, ${posted}.`}
      style={styles.card}
    >
      <CategoryCover
        category={gig.category}
        height={COVER_HEIGHT}
        radius={20}
        iconSize={48}
        price={price}
      />
      <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {gig.title}
      </Text>
      <View style={styles.person}>
        <UserAvatar name={gig.ownerName} avatar={gig.ownerAvatar} size={20} />
        <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {gig.ownerName}
        </Text>
        <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
        <Text style={styles.meta} numberOfLines={1} maxFontSizeMultiplier={1.2}>
          · {posted}
        </Text>
      </View>
    </PressableScale>
  );
}

export const GigCarouselCard = memo(GigCarouselCardBase);

const styles = StyleSheet.create({
  card: {
    width: CAROUSEL_CARD_WIDTH,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.text,
    marginTop: 10,
    paddingHorizontal: 2,
  },
  person: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.textBody,
    flexShrink: 1,
  },
  meta: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
    flexShrink: 0,
  },
});
