import { useQuery, useQueryClient, useMutation, type QueryClient } from "@tanstack/react-query";
import { authApi } from "./routes";
import { queryKeys } from "../queryKeys";
import type { LoginRequest, SignupRequest, SignupResponse } from "./types";
import type { User } from "../user/types";

async function setAuthenticatedUser(qc: QueryClient, user: User) {
  // Cancel stale guest/previous-user reads before seeding the actual session.
  await Promise.all([
    qc.cancelQueries({ queryKey: queryKeys.auth.me }),
    qc.cancelQueries({ queryKey: queryKeys.user.all }),
    qc.cancelQueries({ queryKey: queryKeys.polls.all }),
    qc.cancelQueries({ queryKey: queryKeys.votes.all }),
  ]);

  qc.removeQueries({ queryKey: queryKeys.user.all });
  qc.removeQueries({ queryKey: queryKeys.polls.all });
  qc.removeQueries({ queryKey: queryKeys.votes.all });
  qc.removeQueries({ queryKey: queryKeys.auth.visit });

  qc.setQueryData(queryKeys.auth.me, user);
  if (user.profile) qc.setQueryData(queryKeys.user.me, user.profile);
}

export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: authApi.me,
    staleTime: 15 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

export function useVisit() {
  return useQuery({
    queryKey: queryKeys.auth.visit,
    queryFn: authApi.visit,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: LoginRequest) => authApi.login(body),
    onSuccess: ({ user }) => setAuthenticatedUser(qc, user),
  });
}

export function useSignup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: SignupRequest): Promise<SignupResponse> => authApi.signup(body),
    onSuccess: async (response) => {
      if ("authenticated" in response) {
        await setAuthenticatedUser(qc, response.user);
      }
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      qc.clear();
    },
  });
}
