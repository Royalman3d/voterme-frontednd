import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { queryKeys } from "../queryKeys";
import { votesApi } from "./routes";
import type { CastVote, CreateVoter } from "./types";

export function useCheckVote(params: { pollId: number; enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.votes.check(params.pollId),
    queryFn: () => votesApi.check(params.pollId),
    enabled: params.enabled ?? true,
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useVoteOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["votes", "cast"],
    mutationFn: (body: { pollId: number; payload: CastVote }) =>
      votesApi.vote(body.pollId, body.payload),
    retry: false,
    onSuccess: (data, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.polls.detail(variables.pollId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.polls.all });
      // Seed the check cache with the fresh votes so remounts of this
      // PollCard don't re-fetch. Also makes the "voted" state survive
      // navigation away and back.
      if (data?.votes) {
        qc.setQueryData(queryKeys.votes.check(variables.pollId), data.votes);
      }
    },
  });
}


export const useVoterRoll = (pollId: number) => {
  return useQuery({
    queryKey: queryKeys.votes.roll(pollId),
    queryFn: () => votesApi.getPrivateRegistrar(pollId),
    enabled: !!pollId,
  });
};

export const useDeleteVoterRoll = (pollId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (identifiers: string[]) =>
      votesApi.deletePrivateRegistrar(pollId, identifiers),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.votes.roll(pollId) });
    },
  });
};

export const useRegisterVoter = (pollId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (identifiers: CreateVoter[]) =>
      votesApi.addPrivateRegistrar(pollId, identifiers),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.votes.roll(pollId) });
    },
  });
};