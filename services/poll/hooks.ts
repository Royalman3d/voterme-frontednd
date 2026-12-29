import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type {
  Poll,
  PollCreate,
  PollListParams,
  PollStatus,
  PollUpdate,
  PrivatePollPasskeys,
} from "./types";
import { pollsApi } from "./routes";
import { queryKeys } from "../queryKeys";

export function usePolls(params: PollListParams = {}) {
  return useQuery({
    queryKey: queryKeys.polls.list(params),
    queryFn: () => pollsApi.list(params),
    staleTime: 30_000,
  });
}

export function usePoll(id: number) {
  return useQuery({
    queryKey: queryKeys.polls.detail(id),
    queryFn: () => pollsApi.get(id),
    staleTime: 30_000,
    enabled: Number.isFinite(id),
  });
}

export function useDefaultPoll() {
  return useQuery({
    queryKey: queryKeys.polls.filtered({default: 1}),
    queryFn: () => pollsApi.getDefault(),
    staleTime: Infinity,
  });
}

export function useCreatePoll() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: PollCreate) => pollsApi.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.polls.all });
    },
  });
}

export function useGetPrivatePoll(id: number) {
  return useMutation({
    mutationFn: (body: PrivatePollPasskeys) => pollsApi.getPrivatePoll(id, body)
  });
}

export function useUpdatePoll(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: PollUpdate) => pollsApi.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.polls.all });
    },
  });
}

export function useDeletePoll() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => pollsApi.remove(id),

    onMutate: async (id) => {
      await qc.cancelQueries({
        queryKey: queryKeys.polls.all,
      });

      const previous = qc.getQueriesData<Poll[]>({
        queryKey: queryKeys.polls.all,
      });

      qc.setQueriesData<Poll[]>({ queryKey: queryKeys.polls.all }, (old) =>
        Array.isArray(old) ? old.filter((poll) => poll.id !== id) : old
      );

      return { previous };
    },

    onError: (_error, _id, context) => {
      context?.previous.forEach(([key, data]) => {
        qc.setQueryData(key, data);
      });
    },

    onSuccess: (_data, id) => {
      qc.removeQueries({
        queryKey: queryKeys.polls.detail(id),
        exact: true,
      });
    },

    onSettled: () => {
      void qc.invalidateQueries({
        queryKey: queryKeys.polls.all,
      });
    },
  });
}

export function useMyPolls(params: PollListParams = {}) {
  return useQuery({
    queryKey: queryKeys.polls.my(params),
    queryFn: () => pollsApi.myPolls(params),
  });
}

export function usePollsByCreator(
  creatorId: string,
  params: PollListParams = {}
) {
  return useQuery({
    queryKey: queryKeys.polls.byCreator(creatorId, params),
    queryFn: () => pollsApi.byCreator(creatorId, params),
    enabled: !!creatorId,
  });
}

export function useUpdatePollStatus(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: PollStatus) => pollsApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.polls.all });
    },
  });
}

export function useFilteredPolls(params: Record<string, unknown>) {
  return useQuery({
    queryKey: queryKeys.polls.filtered(params),
    queryFn: () => pollsApi.getFiltered(params),
  });
}
