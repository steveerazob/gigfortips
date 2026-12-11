import { useSessionStore } from "@/presentation/session/sessionStore";

export function useProfileViewModel() {
  const session = useSessionStore((s) => s.session);
  const signOut = useSessionStore((s) => s.signOut);
  const user = session.status === "signedIn" ? session.user : null;

  return { user, signOut };
}
