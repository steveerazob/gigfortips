import { container } from "@/composition/container";
import { VERIFICATION_CODE_LENGTH } from "@/domain/entities/EmailVerification";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import type { PasswordResetError } from "@/domain/errors/PasswordResetError";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { useToastStore } from "@/presentation/toast/toastStore";
import { formatCountdown } from "@/ui/format";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_COOLDOWN_SECONDS = 60;

export type ResetStep = "email" | "code";

type FieldErrors = { email?: string; password?: string };

function resetMessage(error: PasswordResetError): string | null {
  switch (error.kind) {
    case "invalid_input":
      return null;
    case "code_invalid":
      return "That code isn't right. Check the email and try again.";
    case "code_expired":
      return "This code has expired or was already used. Ask for a new one below.";
    case "too_many_attempts":
      return "Too many tries. Wait a minute and try again.";
    case "unavailable":
      return "Can't reach GigForTips. Check your connection and try again.";
    case "unexpected":
      return "Something went wrong. Please try again.";
  }
}

function splitIssues(issues: FieldIssue[]): {
  errors: FieldErrors;
  codeIssue: string | null;
} {
  const errors: FieldErrors = {};
  let codeIssue: string | null = null;
  for (const issue of issues) {
    if (issue.field === "email" && !errors.email) errors.email = issue.message;
    else if (issue.field === "password" && !errors.password)
      errors.password = issue.message;
    else if (issue.field === "code") codeIssue = issue.message;
  }
  return { errors, codeIssue };
}

export function useResetPasswordViewModel(initialEmail: string) {
  const signIn = useSessionStore((s) => s.signIn);
  const showToast = useToastStore((s) => s.show);

  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmailState] = useState(initialEmail.trim());
  const [code, setCodeState] = useState("");
  const [newPassword, setNewPasswordState] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [codeError, setCodeError] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"error" | "info">("error");
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [expired, setExpired] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const busyRef = useRef(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const showError = useCallback((error: PasswordResetError) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setFailedAttempts((n) => n + 1);
    setMessageTone("error");

    if (error.kind === "invalid_input") {
      const { errors, codeIssue } = splitIssues(error.issues);
      setFieldErrors(errors);
      setCodeError(codeIssue !== null);
      setMessage(codeIssue);
      return;
    }

    setMessage(resetMessage(error));
    if (error.kind === "code_invalid" || error.kind === "code_expired") {
      setCodeError(true);
      setCodeState("");
    }
    if (error.kind === "code_expired") setExpired(true);
  }, []);

  const requestCode = useCallback(
    async (isResend: boolean) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setSending(true);
      setMessage(null);
      setFieldErrors({});
      try {
        const result = await container.auth.requestPasswordReset({ email });
        if (result.ok) {
          setStep("code");
          setExpired(false);
          setCodeError(false);
          setCodeState("");
          setResendIn(
            result.value.resendAfterSeconds || DEFAULT_COOLDOWN_SECONDS,
          );
          if (isResend) {
            setMessageTone("info");
            setMessage(
              "If an account exists for this email, we sent a new code.",
            );
          }
          return;
        }
        showError(result.error);
      } finally {
        busyRef.current = false;
        setSending(false);
      }
    },
    [email, showError],
  );

  const reset = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setResetting(true);
    setMessage(null);
    setFieldErrors({});
    setCodeError(false);
    try {
      const result = await container.auth.resetPassword({
        email,
        code,
        newPassword,
      });
      if (result.ok) {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
        setNewPasswordState("");
        showToast("Password updated");
        signIn(result.value);
        return;
      }
      showError(result.error);
    } finally {
      busyRef.current = false;
      setResetting(false);
    }
  }, [email, code, newPassword, signIn, showToast, showError]);

  const setEmail = useCallback((value: string) => {
    setEmailState(value);
    setFieldErrors((e) => ({ ...e, email: undefined }));
    setMessage(null);
  }, []);

  const setCode = useCallback(
    (value: string): boolean => {
      const digits = value
        .replace(/\D/g, "")
        .slice(0, VERIFICATION_CODE_LENGTH);
      setCodeState(digits);
      setCodeError(false);
      if (messageTone === "error" && !expired) setMessage(null);
      return digits.length === VERIFICATION_CODE_LENGTH;
    },
    [messageTone, expired],
  );

  const setNewPassword = useCallback((value: string) => {
    setNewPasswordState(value);
    setFieldErrors((e) => ({ ...e, password: undefined }));
  }, []);

  const changeEmail = useCallback(() => {
    setStep("email");
    setCodeState("");
    setNewPasswordState("");
    setFieldErrors({});
    setCodeError(false);
    setMessage(null);
    setExpired(false);
  }, []);

  return {
    step,
    failedAttempts,
    email,
    code,
    newPassword,
    fieldErrors,
    codeError,
    message,
    messageTone,
    sending,
    resetting,
    expired,
    canResend: resendIn <= 0 && !sending,
    resendLabel:
      resendIn > 0
        ? `Send a new code in ${formatCountdown(resendIn)}`
        : "Send a new code",
    setEmail,
    setCode,
    setNewPassword,
    sendCode: () => void requestCode(false),
    resend: () => {
      if (resendIn <= 0) void requestCode(true);
    },
    reset: () => void reset(),
    changeEmail,
  };
}
