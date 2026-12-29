"use client";

import {
  useQuery,
  useQueryClient,
  useMutation,
  type QueryClient,
} from "@tanstack/react-query";

import type { ProfileUpdate, User, UserProfile } from "./types";
import { userApi } from "./routes";
import { queryKeys } from "../queryKeys";

async function syncProfile(qc: QueryClient, profile: UserProfile) {
  await qc.cancelQueries({
    queryKey: queryKeys.user.me,
    exact: true,
  });

  qc.setQueryData(queryKeys.user.me, profile);

  await qc.cancelQueries({
    queryKey: queryKeys.auth.me,
    exact: true,
  });

  qc.setQueryData<User>(queryKeys.auth.me, (previous) =>
    previous ? { ...previous, profile } : previous,
  );
}

export function useMyProfile() {
  return useQuery({
    queryKey: queryKeys.user.me,
    queryFn: () => userApi.getProfile(),

    staleTime: 60_000,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (body: ProfileUpdate) => userApi.updateProfile(body),

    onSuccess: (profile) => syncProfile(qc, profile),
  });
}

export function useSetAvatar() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => userApi.setAvatar(file),

    onSuccess: (profile) => syncProfile(qc, profile),
  });
}
