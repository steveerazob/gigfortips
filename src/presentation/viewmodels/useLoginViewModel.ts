import { container } from "@/composition/container";
import { formMessage, toFieldErrors } from "@/presentation/auth/authMessages";
import { usePendingVerificationStore } from "@/presentation/auth/pendingVerificationStore";
import { useSessionStore } from "@/presentation/session/sessionStore";
import * as Haptics from "expo-haptics";
import { useState } from "react";

export function useLoginViewModel() {
  const signIn = useSessionStore((s) => s.signIn);
  const sessionExpired = useSessionStore(
    (s) => s.session.status === "signedOut" && s.session.reason === "expired",
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  async function submit(): Promise<"verify" | null> {
    if (submitting) return null;
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    const result = await container.auth.login({ email, password });
    setSubmitting(false);

    if (result.ok) {
      if (result.value.status === "signedIn") {
        signIn(result.value.user);
        return null;
      }

      usePendingVerificationStore.getState().start({
        email: result.value.email,
        password,
        resendAfterSeconds: 0,
      });
      return "verify";
    }

    if (result.error.kind === "invalid_input") {
      setFieldErrors(toFieldErrors(result.error.issues));
    }
    setFormError(formMessage(result.error));
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setFailedAttempts((n) => n + 1);
    return null;
  }

  return {
    email,
    password,
    fieldErrors,
    formError,
    submitting,
    failedAttempts,
    notice: sessionExpired
      ? "Your session has expired. Please sign in again."
      : null,

    setEmail(value: string) {
      setEmail(value);
      setFieldErrors(({ email: _removed, ...rest }) => rest);
    },
    setPassword(value: string) {
      setPassword(value);
      setFieldErrors(({ password: _removed, ...rest }) => rest);
    },
    submit,
  };
}
