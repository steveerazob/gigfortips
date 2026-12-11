import { DangerButton } from "@/components/gig/DangerButton";
import { QueuedNotice } from "@/components/gig/GigActionBar";
import { PrimaryButton } from "@/components/PrimaryButton";
import type { Gig, GigAction } from "@/domain/entities/Gig";
import type {
    ActionRequest,
    GigDetailView,
} from "@/presentation/viewmodels/useGigDetailViewModel";
import { Alert } from "react-native";

type Props = {
  gig: Gig;
  view: GigDetailView;
  pendingAction: GigAction | null;
  run: (request: ActionRequest) => Promise<boolean>;
  onCancelled: () => void;
};

// Confirmar SOLO lo destructivo o irreversible (Tidwell; Kaur cap. 8).
function confirmCancel(onConfirm: () => void) {
  Alert.alert(
    "Cancel this gig?",
    "Students won't see it anymore. This can't be undone.",
    [
      { text: "Keep gig", style: "cancel" },
      { text: "Cancel gig", style: "destructive", onPress: onConfirm },
    ],
  );
}

// Completar también es irreversible. Nombrar al trabajador hace pensar en lo que
// se confirma, en vez de tocar "OK" por costumbre. Tras completar NOS QUEDAMOS:
// ver "Completed" es la recompensa del ciclo. Sin red, queda en cola (C3.4).
function confirmComplete(workerName: string | null, onConfirm: () => void) {
  const worker = workerName ?? "the student";
  Alert.alert(
    "Mark this gig as done?",
    `Confirm only if ${worker} finished the work. This can't be undone.`,
    [
      { text: "Not yet", style: "cancel" },
      { text: "Mark as done", onPress: onConfirm },
    ],
  );
}

// El botón según la acción que el servidor permite. Aceptar y completar van
// en DORADO (la acción principal de la app); cancelar, en contorno rojo.
// Si "Mark as done" ya está en cola sin red, en vez del botón va el aviso.
export function GigPrimaryAction({
  gig,
  view,
  pendingAction,
  run,
  onCancelled,
}: Props) {
  if (view.queuedNotice) return <QueuedNotice text={view.queuedNotice} />;

  const cancelThenLeave = async () => {
    // Cancelado: ya no hay nada que ver aquí.
    if (await run({ action: "cancel" })) onCancelled();
  };

  switch (view.primaryAction) {
    case "accept":
      return (
        <PrimaryButton
          title={view.acceptLabel}
          variant="gold"
          trailingIcon="checkmark"
          onPress={() => void run({ action: "accept" })}
          loading={pendingAction === "accept"}
        />
      );
    case "complete":
      return (
        <PrimaryButton
          title="Mark as done"
          variant="gold"
          trailingIcon="checkmark-done"
          onPress={() =>
            confirmComplete(
              gig.workerName,
              () => void run({ action: "complete" }),
            )
          }
          loading={pendingAction === "complete"}
        />
      );
    case "cancel":
      return (
        <DangerButton
          title="Cancel gig"
          onPress={() => confirmCancel(() => void cancelThenLeave())}
          loading={pendingAction === "cancel"}
        />
      );
    default:
      return null;
  }
}
