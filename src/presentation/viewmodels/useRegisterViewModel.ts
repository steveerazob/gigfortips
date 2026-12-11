import { container } from "@/composition/container";
import { formMessage, toFieldErrors } from "@/presentation/auth/authMessages";
import { usePendingVerificationStore } from "@/presentation/auth/pendingVerificationStore";
import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";

export function useRegisterViewModel() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  const lastAttemptUnavailable = useRef(false);

  async function submit(): Promise<boolean> {
    if (submitting) return false;
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    const result = await container.auth.register({
      email,
      password,
      displayName,
    });
    setSubmitting(false);

    if (result.ok) {
      usePendingVerificationStore.getState().start({
        email: result.value.email,
        password,
        resendAfterSeconds: result.value.resendAfterSeconds,
      });
      lastAttemptUnavailable.current = false;
      return true;
    }

    const error = result.error;
    if (error.kind === "invalid_input") {
      setFieldErrors(toFieldErrors(error.issues));
    }

    if (error.kind === "email_taken" && lastAttemptUnavailable.current) {
      setFormError(
        "Your account may have been created on your last attempt. Try signing in.",
      );
    } else {
      setFormError(formMessage(error));
    }
    lastAttemptUnavailable.current = error.kind === "unavailable";
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setFailedAttempts((n) => n + 1);
    return false;
  }

  return {
    displayName,
    email,
    password,
    fieldErrors,
    formError,
    submitting,
    failedAttempts,
    setDisplayName(value: string) {
      setDisplayName(value);
      setFieldErrors(({ displayName: _removed, ...rest }) => rest);
    },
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
