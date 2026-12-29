import { z } from "zod";
import { UserSchema } from "../user/types";

export const LoginRequestSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const SignupRequestSchema = LoginRequestSchema.extend({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.-]{3,50}$/),
  password: z.string().min(8).max(128),
  full_name: z.string().trim().max(200).optional().transform((value) => value || undefined),
});
export type SignupRequest = z.input<typeof SignupRequestSchema>;

export const SessionSchema = z.object({
  authenticated: z.literal(true),
  user: UserSchema,
});
export type SessionResponse = z.infer<typeof SessionSchema>;

/** @deprecated Browser auth no longer returns access or refresh tokens. */
export type TokenResponse = SessionResponse;

export const ConfirmationSchema = z.object({
  status: z.literal("confirmation_required"),
  message: z.string(),
});
export type SignupConfirmationResponse = z.infer<typeof ConfirmationSchema>;

export const SignupResponseSchema = z.union([SessionSchema, ConfirmationSchema]);
export type SignupResponse = z.infer<typeof SignupResponseSchema>;

export const AuthVisitSchema = z.object({ authenticated: z.boolean() });

export const UsernameAvailabilitySchema = z.object({
  username: z.string(),
  available: z.boolean(),
});

export const RecoveryRequestedSchema = z.object({ message: z.string() });

export const ForgotPasswordSchema = z.object({ email: z.email() });

export const ResetPasswordSchema = z.object({
  email: z.email(),
  code: z.string().min(1),
  password: z.string().min(8).max(72).refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    "Password is too long in UTF-8 bytes.",
  ),
});

export const SignupFormSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(1, "Choose a username.")
      .max(71)
      .regex(
        /^[a-z0-9_.-]{3,50}$/,
        "Use 3–24 letters, numbers, or underscores."
      ),
    full_name: z.string().trim(),
    email: z.email().trim().min(1, "Enter your email."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type Errors = {
  username?: string;
  full_name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
};

export const SignInSchema = z.object({
  identifier: z
    .email()
    .trim()
    .min(1, "Enter your email."),
  password: z.string().min(1, "Enter your password."),
});
