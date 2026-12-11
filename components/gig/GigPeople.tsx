import { GigPerson } from "@/components/gig/GigPerson";
import type { Gig } from "@/domain/entities/Gig";
import { colors, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

// Qué hizo cada persona, dicho desde quien mira (yo, o la otra persona).
function ownerRole(gig: Gig): string {
  return gig.isMine ? "You posted this gig" : "Posted this gig";
}

function workerRole(gig: Gig): string {
  if (gig.status === "completed") {
    return gig.isMine ? "Did this gig" : "You did this gig";
  }
  if (gig.status === "cancelled") {
    return gig.isMine ? "Had accepted this gig" : "You had accepted this gig";
  }
  return gig.isMine ? "Doing this gig" : "You're doing this gig";
}

// Personas del gig: quien lo publicó y, si ya hay trato, quien lo hace.
// Tocar a alguien abre su perfil público. El servidor solo manda el contacto
// a los dos participantes; el botón "Email" va junto a la OTRA persona.
export function GigPeople({
  gig,
  onEmailContact,
  onOpenProfile,
}: {
  gig: Gig;
  onEmailContact: () => void;
  onOpenProfile: (userId: string) => void;
}) {
  const contactRole = gig.contact?.role ?? null;
  // Sin id (un servidor viejo), la persona se muestra pero no se puede tocar.
  const { ownerId, workerId } = gig;

  return (
    <View style={styles.section}>
      <GigPerson
        userId={ownerId}
        name={gig.ownerName}
        avatar={gig.ownerAvatar}
        role={ownerRole(gig)}
        onOpen={ownerId ? () => onOpenProfile(ownerId) : undefined}
        onEmail={contactRole === "owner" ? onEmailContact : undefined}
      />
      {gig.workerName ? (
        <GigPerson
          userId={workerId}
          name={gig.workerName}
          avatar={gig.workerAvatar}
          role={workerRole(gig)}
          onOpen={workerId ? () => onOpenProfile(workerId) : undefined}
          onEmail={contactRole === "worker" ? onEmailContact : undefined}
        />
      ) : null}
      {gig.contact ? (
        <View style={styles.privacyRow}>
          <Ionicons
            name="lock-closed-outline"
            size={14}
            color={colors.textMuted}
          />
          <Text style={styles.privacyText}>
            Only the two of you can see each other's email.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  privacyText: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
  },
});
