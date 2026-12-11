import { DetailSkeleton } from "@/components/gig/DetailSkeleton";
import { GigDetails } from "@/components/gig/GigDetails";
import { StateMessage } from "@/components/StateMessage";
import type {
    GigDetailState,
    GigDetailView,
} from "@/presentation/viewmodels/useGigDetailViewModel";
import type { GigRatingView } from "@/presentation/viewmodels/useGigRating";

type Props = {
  state: GigDetailState;
  view: GigDetailView;
  notice: string | null;
  rating: GigRatingView | null;
  onBack: () => void;
  onRetry: () => void;
  onBackOut: () => void;
  onEmailContact: () => void;
  onOpenProfile: (userId: string) => void;
};

// El cuerpo del detalle según el estado de la pantalla: un estado, un dibujo.
export function GigDetailBody({
  state,
  view,
  notice,
  rating,
  onBack,
  onRetry,
  onBackOut,
  onEmailContact,
  onOpenProfile,
}: Props) {
  switch (state.status) {
    case "loading":
      return <DetailSkeleton />;
    case "not_found":
      return (
        <StateMessage
          icon="eye-off-outline"
          title="This gig is no longer available"
          body="Another student may have accepted it, or the student who posted it cancelled it."
          actionLabel="Back to gigs"
          onAction={onBack}
        />
      );
    case "offline":
      return (
        <StateMessage
          icon="cloud-offline-outline"
          title="You're offline"
          body="Connect to the internet to see this gig."
          actionLabel="Try again"
          onAction={onRetry}
        />
      );
    case "error":
      return (
        <StateMessage
          icon="alert-circle-outline"
          title="Can't load this gig"
          body={state.message}
          actionLabel="Try again"
          onAction={onRetry}
        />
      );
    case "success":
      return (
        <GigDetails
          gig={state.gig}
          categoryLabel={view.categoryLabel}
          statusLabel={view.status?.label ?? ""}
          statusDetail={view.status?.detail ?? ""}
          statusTone={view.status?.tone ?? "closed"}
          timeline={view.timeline}
          backOut={view.backOut}
          rating={rating}
          notice={notice}
          onBackOut={onBackOut}
          onEmailContact={onEmailContact}
          onOpenProfile={onOpenProfile}
        />
      );
  }
}
