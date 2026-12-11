import { playHaptic, type HapticKind } from "@/ui/haptics";
import type { ReactNode } from "react";
import {
    Pressable,
    type GestureResponderEvent,
    type PressableProps,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PRESS_IN = { duration: 50 };
const RELEASE = { damping: 20, stiffness: 500, mass: 0.5 };

type Props = Omit<PressableProps, "style" | "children"> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  pressedScale?: number;
  haptic?: HapticKind;
  hapticOn?: "press" | "pressIn";
};

export function PressableScale({
  style,
  children,
  pressedScale = 0.97,
  haptic = "none",
  hapticOn = "press",
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: Props) {
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * (1 - pressedScale) }],
  }));

  function handlePressIn(event: GestureResponderEvent) {
    pressed.value = withTiming(1, PRESS_IN);
    if (hapticOn === "pressIn") playHaptic(haptic);
    onPressIn?.(event);
  }

  function handlePressOut(event: GestureResponderEvent) {
    pressed.value = withSpring(0, RELEASE);
    onPressOut?.(event);
  }

  function handlePress(event: GestureResponderEvent) {
    if (hapticOn === "press") playHaptic(haptic);
    onPress?.(event);
  }

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
