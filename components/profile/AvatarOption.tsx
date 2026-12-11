import { brand } from "@/ui/theme";
import { type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

export const AVATAR_OPTION = 60;

// Una opción de avatar. El elegido lleva un aro dorado.
export function AvatarOption({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <View style={styles.avatarCell}>
      <Pressable
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityLabel={label}
        accessibilityState={{ checked: selected }}
        style={({ pressed }) => [
          styles.avatarOption,
          selected && styles.avatarOptionSelected,
          pressed && styles.pressed,
        ]}
      >
        {children}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarCell: {
    width: "25%",
    alignItems: "center",
  },
  // 60 + 3 de aire + 2 de aro por lado = 70: área táctil holgada.
  avatarOption: {
    width: AVATAR_OPTION + 10,
    height: AVATAR_OPTION + 10,
    borderRadius: (AVATAR_OPTION + 10) / 2,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarOptionSelected: {
    borderColor: brand.gold,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
