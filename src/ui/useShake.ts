import { useEffect } from "react";
import {
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
} from "react-native-reanimated";

const STEP = { duration: 50 };

export function useShake(trigger: number) {
  const x = useSharedValue(0);

  useEffect(() => {
    if (trigger === 0) return;
    x.value = withSequence(
      withTiming(-10, STEP),
      withTiming(10, STEP),
      withTiming(-6, STEP),
      withTiming(6, STEP),
      withTiming(-2, STEP),
      withTiming(0, STEP),
    );
  }, [trigger, x]);

  return useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
}
