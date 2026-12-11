import { spacing } from "@/ui/theme";
import { formStyles } from "@/ui/formStyles";
import { Pressable, Text, View } from "react-native";

// Debajo del formulario: una pregunta y su enlace, entre dos líneas.
// Por ejemplo, "Wrong email? Change it".
export function AuthFooterLink({
  question,
  action,
  onPress,
}: {
  question: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View style={formStyles.footer}>
      <View style={formStyles.footerLine} />
      <Pressable
        onPress={onPress}
        style={formStyles.footerLinkRow}
        accessibilityRole="link"
        hitSlop={spacing.md}
      >
        <Text style={formStyles.footerText}>{question}</Text>
        <Text style={formStyles.footerLink}>{action}</Text>
      </Pressable>
      <View style={formStyles.footerLine} />
    </View>
  );
}
