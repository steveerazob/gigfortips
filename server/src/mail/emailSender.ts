import { config } from "../config";

export type CodeMessage = {
  to: string;
  displayName: string;
  code: string;
  expiresInMinutes: number;
};

export interface EmailSender {
  sendVerificationCode(message: CodeMessage): Promise<void>;
  sendPasswordResetCode(message: CodeMessage): Promise<void>;
}

const consoleEmailSender: EmailSender = {
  async sendVerificationCode({ to, code, expiresInMinutes }) {
    console.log(
      `[dev-mail] Verification code for ${to}: ${code} (expires in ${expiresInMinutes} min)`,
    );
  },
  async sendPasswordResetCode({ to, code, expiresInMinutes }) {
    console.log(
      `[dev-mail] Password reset code for ${to}: ${code} (expires in ${expiresInMinutes} min)`,
    );
  },
};

function createEmailSender(): EmailSender {
  switch (config.emailDelivery) {
    case "console":
      return consoleEmailSender;
  }
}

export const emailSender = createEmailSender();
