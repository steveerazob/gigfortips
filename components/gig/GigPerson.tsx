import { PressableScale } from "@/components/PressableScale";
import { TopHelperBadge } from "@/components/TopHelperBadge";
import { UserAvatar } from "@/components/UserAvatar";
import type { AvatarChoice } from "@/domain/entities/Avatar";
import { usePersonMajor } from "@/presentation/viewmodels/usePersonMajor";
import { usePersonReputation } from "@/presentation/viewmodels/usePersonReputation";
import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

const AVATAR = 44;

// Lo que lee el lector de pantalla: todo lo que se ve, en una frase.
function personLabel(
  name: string,
  headline: string,
  reputation: { topHelper: boolean; label: string | null },
  canOpen: boolean,
): string {
  const parts = [
    `${name}, verified Keiser account.`,
    reputation.topHelper ? "Top Helper." : null,
    `${headline}.`,
    reputation.label ? `${reputation.label}.` : null,
    canOpen ? "Open profile." : null,
  ];
  return parts.filter((part) => part !== null).join(" ");
}

function EmailButton({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Email ${name}`}
      hitSlop={4}
      android_ripple={{ color: colors.skeleton, borderless: false }}
      pressedScale={0.95}
      style={styles.emailButton}
    >
      <Ionicons name="mail-outline" size={16} color={colors.primary} />
      <Text style={styles.emailText}>Email</Text>
    </PressableScale>
  );
}

// Una persona del gig: su avatar, su nombre con la insignia de verificado y
// su carrera (de su perfil). Tocarla abre su perfil; si es la OTRA persona y
// ya hay trato, lleva además "Email".
export function GigPerson({
  userId,
  name,
  avatar,
  role,
  onOpen,
  onEmail,
}: {
  userId: string | null;
  name: string;
  avatar: AvatarChoice | null;
  role: string;
  onOpen?: () => void;
  onEmail?: () => void;
}) {
  const major = usePersonMajor(userId);
  const reputation = usePersonReputation(userId);
  const headline = major ? `${role} · ${major}` : role;

  return (
    <View style={styles.person}>
      <Pressable
        onPress={onOpen}
        disabled={!onOpen}
        accessibilityRole={onOpen ? "button" : undefined}
        accessibilityLabel={personLabel(name, headline, reputation, !!onOpen)}
        android_ripple={onOpen ? { color: colors.skeleton } : undefined}
        style={({ pressed }) => [
          styles.personInfo,
          pressed && styles.personPressed,
        ]}
      >
        <UserAvatar name={name} avatar={avatar} size={AVATAR} />
        <View style={styles.personText}>
          <View style={styles.personNameRow}>
            <Text style={styles.personName} numberOfLines={1}>
              {name}
            </Text>
            {/* Solo las cuentas con su correo de Keiser verificado usan la app */}
            <Ionicons
              name="checkmark-circle"
              size={15}
              color={colors.primary}
            />
            {reputation.topHelper ? <TopHelperBadge small /> : null}
          </View>
          <Text style={styles.personRole} numberOfLines={1}>
            {headline}
          </Text>
          {reputation.label ? (
            <Text style={styles.personReputation} numberOfLines={1}>
              {reputation.label}
            </Text>
          ) : null}
        </View>
        {onOpen ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        ) : null}
      </Pressable>
      {onEmail ? <EmailButton name={name} onPress={onEmail} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  person: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  personInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.button,
    overflow: "hidden", // el ripple no se sale de las esquinas
  },
  personPressed: {
    opacity: 0.7,
  },
  personText: {
    flex: 1,
    gap: 2,
  },
  personNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  personName: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
    flexShrink: 1,
  },
  personReputation: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.text,
  },
  personRole: {
    ...typography.caption,
    color: colors.textMuted,
  },
  // "Email": compacto pero tocable (44 de alto, + hitSlop).
  emailButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.primarySoft,
    overflow: "hidden",
  },
  emailText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.primary,
  },
});
