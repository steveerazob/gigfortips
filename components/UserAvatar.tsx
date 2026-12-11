import type { AvatarChoice } from "@/domain/entities/Avatar";
import { avatarBackdrop, avatarUri } from "@/ui/avatarArt";
import { initials } from "@/ui/format";
import { brand, colors, fonts } from "@/ui/theme";
import { Image } from "expo-image";
import { memo, useMemo, useState } from "react";
import {
    StyleSheet,
    Text,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

type Props = {
  name: string;
  avatar: AvatarChoice | null | undefined;
  size: number;
  tone?: "brand" | "soft";
  ring?: boolean;
  style?: StyleProp<ViewStyle>;
};

function UserAvatarBase({
  name,
  avatar,
  size,
  tone = "soft",
  ring = false,
  style,
}: Props) {
  const uri = useMemo(() => (avatar ? avatarUri(avatar) : null), [avatar]);
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const circle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (avatar && uri && uri !== failedUri) {
    return (
      <View
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.base,
          circle,
          { backgroundColor: avatarBackdrop(avatar.seed) },
          ring && styles.ring,
          style,
        ]}
      >
        <Image
          source={{ uri }}
          style={{ width: size, height: size }}
          contentFit="contain"
          cachePolicy="memory"
          transition={0}
          accessible={false}
          onError={() => setFailedUri(uri)}
        />
      </View>
    );
  }

  const isBrand = tone === "brand";
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.base,
        circle,
        isBrand ? styles.brand : styles.soft,
        ring && styles.ring,
        style,
      ]}
    >
      <Text
        maxFontSizeMultiplier={1}
        style={[
          isBrand ? styles.brandText : styles.softText,
          { fontSize: Math.round(size * (isBrand ? 0.36 : 0.4)) },
        ]}
      >
        {initials(name)}
      </Text>
    </View>
  );
}

export const UserAvatar = memo(UserAvatarBase);

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  ring: {
    borderWidth: 2,
    borderColor: brand.goldBright,
  },
  brand: {
    backgroundColor: brand.navy,
  },
  soft: {
    backgroundColor: colors.primarySoft,
  },
  brandText: {
    fontFamily: fonts.display,
    color: brand.goldBright,
  },
  softText: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
});
