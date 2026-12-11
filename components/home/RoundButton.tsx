import { colors } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet } from "react-native";

// Botón redondo gris suave (escanear). El mismo en la barra compacta.
export function RoundButton({
  icon,
  label,
  onPress,
  small = false,
}: {
  icon: "scan-outline";
  label: string;
  onPress: () => void;
  small?: boolean;
}) {
  const size = small ? 40 : 44;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={small ? 4 : 0}
      style={({ pressed }) => [
        styles.roundButton,
        { width: size, height: size, borderRadius: size / 2 },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={small ? 20 : 22} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  roundButton: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.soft,
  },
});
