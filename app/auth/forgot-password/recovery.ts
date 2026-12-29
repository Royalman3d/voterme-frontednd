import { isAxiosError } from "axios";
import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .transform((email) => email.toLowerCase());

export const recoverySchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[0-9]+$/, "Enter the numeric code from your email."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .refine(
        (password) => new TextEncoder().encode(password).length <= 72,
        "Password is too long.",
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type Stage = "email" | "reset" | "done";
export type Errors = Partial<
  Record<"email" | "code" | "password" | "confirmPassword" | "form", string>
>;

export function errorMessage(error: unknown, stage: Stage): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 429)
      return "Too many attempts. Please wait before trying again.";
    if (status === 400 || status === 401 || status === 403) {
      if (stage === "reset") {
        const detail = error.response?.data?.detail;
        if (typeof detail === "string") return detail;
        return "The code or password was not accepted. Request a new code if needed.";
      }
      return "We couldn't process your request. Try again.";
    }
    if (status === 422)
      return "Check the information you entered and try again.";
    if (!error.response)
      return "Couldn't connect. Check your connection and try again.";
  }
  return stage === "reset"
    ? "Could not confirm the reset. Try signing in with your new password before requesting another code."
    : "Recovery is temporarily unavailable. Try again shortly.";
}

export const actionClass =
  "relative inline-flex w-full items-center justify-center rounded-lg bg-stone-950 px-4 py-3.5 text-sm font-semibold text-stone-50 transition-colors hover:bg-[#1a4d2e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60";
