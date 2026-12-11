import { PressableScale } from "@/components/PressableScale";
import { colors, shadows } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { type ComponentProps } from "react";
import { StyleSheet } from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

// Botón redondo blanco que flota sobre la portada.
export function FloatingButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      pressedScale={0.9}
      style={styles.floatingButton}
    >
      <Ionicons name={icon} size={22} color={colors.text} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    ...shadows.float,
  },
});
