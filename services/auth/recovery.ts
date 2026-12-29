import { api } from "../client";
import { parseNoContent } from "../response";
import { ForgotPasswordSchema, RecoveryRequestedSchema, ResetPasswordSchema } from "./types";
import type { z } from "zod";

export async function requestPasswordReset(email: string): Promise<void> {
  const response = await api.post<unknown>(
    "/auth/forgot-password",
    ForgotPasswordSchema.parse({ email }),
  );
  RecoveryRequestedSchema.parse(response.data);
}

export async function resetPassword(
  payload: z.input<typeof ResetPasswordSchema>,
): Promise<void> {
  const response = await api.post<unknown>(
    "/auth/reset-password",
    ResetPasswordSchema.parse(payload),
  );
  parseNoContent(response);
}
