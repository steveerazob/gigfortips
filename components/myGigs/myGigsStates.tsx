import { GigCardSkeleton } from "@/components/GigCardSkeleton";
import { GAP, ROW_HEIGHT } from "@/components/myGigs/myGigsLayout";
import { StateMessage } from "@/components/StateMessage";
import type { Gig, MyGigsRole } from "@/domain/entities/Gig";
import type { ScreenState } from "@/presentation/screenState";
import { spacing } from "@/ui/theme";
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";

// Lo que My Gigs muestra cuando NO hay tarjetas. Como en el feed (feedStates),
// son funciones que devuelven un elemento (o undefined), no componentes.

const SKELETON_KEYS = [0, 1, 2, 3];

function loadingList(): ReactElement {
  return (
    <View accessible accessibilityLabel="Loading your gigs">
      {SKELETON_KEYS.map((key) => (
        <View key={key} style={styles.row}>
          <GigCardSkeleton />
        </View>
      ))}
    </View>
  );
}

// Cada lista vacía tiene su propia salida (Kaur cap. 8: un estado vacío enseña
// qué hacer, no solo dice "no hay nada").
function emptyFor(
  role: MyGigsRole,
  onPost: () => void,
  onFindGig: () => void,
): ReactElement {
  if (role === "posted") {
    return (
      <StateMessage
        icon="megaphone-outline"
        title="You haven't posted a gig yet"
        body="Need a hand with something? Post it and students on campus can accept it."
        actionLabel="Post a gig"
        onAction={onPost}
      />
    );
  }
  return (
    <StateMessage
      icon="hand-left-outline"
      title="No gigs in progress"
      body="Accept a gig from the feed and it will show up here."
      actionLabel="Find a gig"
      onAction={onFindGig}
    />
  );
}

export function myGigsEmptyContent({
  state,
  role,
  hasPending,
  onPost,
  onFindGig,
  onRetry,
}: {
  state: ScreenState<Gig[]>;
  role: MyGigsRole;
  hasPending: boolean;
  onPost: () => void;
  onFindGig: () => void;
  onRetry: () => void;
}): ReactElement | undefined {
  switch (state.status) {
    case "loading":
      return loadingList();
    case "empty":
      // Hay gigs esperando: decir "no has publicado nada" sería contradictorio.
      if (role === "posted" && hasPending) return undefined;
      return emptyFor(role, onPost, onFindGig);
    case "error":
      return (
        <StateMessage
          icon="alert-circle-outline"
          title="Can't load your gigs"
          body={state.message}
          actionLabel="Try again"
          onAction={onRetry}
        />
      );
    case "offline":
      return (
        <StateMessage
          icon="cloud-offline-outline"
          title="You're offline"
          body="Connect to the internet to see your gigs."
          actionLabel="Try again"
          onAction={onRetry}
        />
      );
    default:
      return undefined;
  }
}

const styles = StyleSheet.create({
  row: {
    height: ROW_HEIGHT,
    paddingHorizontal: spacing.xl,
    paddingBottom: GAP,
  },
});
