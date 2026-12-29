import { api } from "../client";
import { parseNoContent } from "../response";
import { UserSchema } from "../user/types";
import {
  AuthVisitSchema,
  ConfirmationSchema,
  LoginRequestSchema,
  SessionSchema,
  SignupRequestSchema,
  UsernameAvailabilitySchema,
  type LoginRequest,
  type SignupRequest,
  type SignupResponse,
} from "./types";

export const authApi = {
  visit: () =>
    api.get<unknown>("/auth").then((r) => AuthVisitSchema.parse(r.data)),

  login: (body: LoginRequest) =>
    api.post<unknown>("/auth/login", LoginRequestSchema.parse(body))
      .then((r) => SessionSchema.parse(r.data)),

  signup: async (body: SignupRequest): Promise<SignupResponse> => {
    const response = await api.post<unknown>(
      "/auth/sign-up",
      SignupRequestSchema.parse(body),
    );

    if (response.status === 202) return ConfirmationSchema.parse(response.data);
    if (response.status === 201) return SessionSchema.parse(response.data);

    throw new Error("Unexpected signup response status");
  },

  logout: () => api.post<unknown>("/auth/logout").then(parseNoContent),

  me: () => api.get<unknown>("/auth/me").then((r) => UserSchema.parse(r.data)),

  checkUsername: (username: string) =>
    api.get<unknown>(`/auth/check-username/${encodeURIComponent(username)}`)
      .then((r) => UsernameAvailabilitySchema.parse(r.data)),
};
