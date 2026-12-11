import { PressableScale } from "@/components/PressableScale";
import { brand, colors } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence,
    withSpring,
    withTiming,
} from "react-native-reanimated";

const STARS = [1, 2, 3, 4, 5] as const;

const CASCADE_MS = 45;
const CELEBRATE_MS = 70;
const POP = { damping: 9, stiffness: 320, mass: 0.6 };

type Props = {
  value: number | null;
  onChange?: (stars: number) => void;
  size?: number;
  label: string;
  celebrate?: boolean;
};

function StarIcon({
  filled,
  size,
  popDelay,
}: {
  filled: boolean;
  size: number;
  popDelay: number | null;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (popDelay === null) return;
    scale.value = withDelay(
      popDelay,
      withSequence(withTiming(1.28, { duration: 110 }), withSpring(1, POP)),
    );
  }, [popDelay, filled, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={style}>
      <Ionicons
        name={filled ? "star" : "star-outline"}
        size={size}
        color={filled ? brand.gold : colors.border}
      />
    </Animated.View>
  );
}

export function StarRating({
  value,
  onChange,
  size = 34,
  label,
  celebrate = false,
}: Props) {
  const [shown, setShown] = useState(value);
  const [from, setFrom] = useState(0);
  if (value !== shown) {
    setFrom(shown ?? 0);
    setShown(value);
  }

  function popDelayFor(star: number): number | null {
    if (celebrate) return (star - 1) * CELEBRATE_MS;
    if (value === null || star > value || star <= from) return null;
    return (star - from - 1) * CASCADE_MS;
  }

  if (!onChange) {
    return (
      <View
        style={styles.row}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${label}: ${value ?? 0} out of 5 stars`}
      >
        {STARS.map((star) => (
          <View key={star} style={styles.star}>
            <StarIcon
              filled={value !== null && star <= value}
              size={size}
              popDelay={popDelayFor(star)}
            />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View
      style={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
    >
      {STARS.map((star) => (
        <PressableScale
          key={star}
          onPress={() => onChange(star)}
          haptic="select"
          pressedScale={0.85}
          hitSlop={4}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === star }}
          accessibilityLabel={star === 1 ? "1 star" : `${star} stars`}
          style={styles.star}
        >
          <StarIcon
            filled={value !== null && star <= value}
            size={size}
            popDelay={popDelayFor(star)}
          />
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  star: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
