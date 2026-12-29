"use client";

import type { OptionResult, Poll } from "@/api/poll/types";
import { queryKeys } from "@/api/queryKeys";
import { useCheckVote, useVoteOption } from "@/api/votes/hooks";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  decodeCheck,
  getPublicResults,
  projectVote,
  type VoteCheck,
} from "./voteResults";

type Receipt = {
  phase: "sending" | "confirmed" | "uncertain" | "rejected" | "closed";
  optionId: string | null;
  // Frozen at click time, never added on top of a newly fetched tally.
  projection?: OptionResult[] | null;
  attempt: number;
};

let nextAttempt = 0;

export function usePollBallot(
  poll: Poll,
  shouldCheckVote: boolean,
  viewerKey: string,
) {
  const queryClient = useQueryClient();
  const receiptKey = queryKeys.votes.receipt(poll.id, viewerKey);

  // The local optimistic receipt survives a scroll/filter unmount.
  // Keep it in the current voter's QueryClient, not the public SSR cache.
  const { data: receipt } = useQuery<Receipt | null>({
    queryKey: receiptKey,
    queryFn: async () => null,
    enabled: false,
    initialData: null,
    staleTime: Infinity,
    gcTime: 30 * 60_000,
  });

  const check = useCheckVote({
    pollId: poll.id,
    enabled:
      shouldCheckVote && (poll.status === "open" || poll.status === "closed"),
  });

  const mutation = useVoteOption();
  const known = useMemo(
    () => (check.data !== undefined ? decodeCheck(check.data, poll.id) : null),
    [check.data, poll.id],
  );

  const publicResults = useMemo(() => getPublicResults(poll), [poll]);
  const pending = receipt?.phase === "sending";
  const voted = known?.voted === true || receipt?.phase === "confirmed";
  const uncertain = !voted && receipt?.phase === "uncertain";
  const locallyClosed = receipt?.phase === "closed";

  const selected = known?.voted
    ? (known.optionId ??
      (receipt?.phase === "confirmed" ? receipt.optionId : null))
    : receipt && (receipt.phase === "confirmed" || pending || uncertain)
      ? receipt.optionId
      : null;

  // Do not make someone wait for an initial status check to vote.
  // The backend remains responsible for eligibility and one vote per voter.
  const canVote =
    poll.status === "open" &&
    !voted &&
    !pending &&
    !uncertain &&
    !locallyClosed;

  const readReceipt = () =>
    queryClient.getQueryData<Receipt | null>(receiptKey);
  const write = (next: Receipt) => queryClient.setQueryData(receiptKey, next);

  // Ignore late mutation completions if this receipt was cleared or replaced.
  function settle(attempt: number, next: Omit<Receipt, "attempt">) {
    if (readReceipt()?.attempt === attempt) {
      write({ ...next, attempt });
    }
  }

  async function refreshCheck(): Promise<VoteCheck | null> {
    try {
      let response = await check.refetch({ cancelRefetch: false });
      let verified = response.isSuccess
        ? decodeCheck(response.data, poll.id)
        : null;

      // The first refetch may have joined a pre-vote request. If it says no
      // vote, make one fresh read before treating that response as final.
      if (verified?.voted === false) {
        response = await check.refetch({ cancelRefetch: true });
        verified = response.isSuccess
          ? decodeCheck(response.data, poll.id)
          : null;
      }

      return verified;
    } catch {
      return null;
    }
  }

  async function reconcile(current: Receipt) {
    if (readReceipt()?.attempt !== current.attempt) return;

    const verified = await refreshCheck();

    if (verified?.voted) {
      // A failed POST can mean an earlier vote was already recorded.
      // Do not infer the selected option from the attempted request.
      settle(current.attempt, {
        phase: "confirmed",
        optionId: verified.optionId,
      });
    } else if (verified?.voted === false) {
      settle(current.attempt, { phase: "rejected", optionId: null });
    } else {
      settle(current.attempt, {
        phase: "uncertain",
        optionId: current.optionId,
      });
    }
  }

  async function cast(optionId: string) {
    // Read synchronously before any await, so fast clicks cannot send twice.
    const latest = readReceipt();
    if (latest && latest.phase !== "rejected") return;
    if (!canVote || !poll.options.some((option) => option.id === optionId))
      return;

    const attempt = ++nextAttempt;
    const now = new Date().getTime();

    if (
      (poll.opens_at && Date.parse(poll.opens_at) > now) ||
      (poll.closes_at && Date.parse(poll.closes_at) <= now)
    ) {
      write({ phase: "closed", optionId: null, attempt });
      return;
    }

    // Immediate optimistic selection AND aggregate projection when authorized.
    // This snapshot stays frozen even if a background feed refresh arrives.
    const projection = projectVote(publicResults, optionId);
    write({ phase: "sending", optionId, projection, attempt });

    try {
      await mutation.mutateAsync({
        pollId: poll.id,
        payload: { option_id: optionId },
      });
    } catch {
      // Remove the speculative +1. A disconnect may still mean the server
      // committed the vote, so verify before offering a second attempt.
      settle(attempt, { phase: "uncertain", optionId });
      if (readReceipt()?.attempt === attempt) {
        void reconcile({ phase: "uncertain", optionId, attempt });
      }
      return;
    }

    // A successful POST is enough to confirm the vote. Never undo this
    // receipt just because the subsequent results request fails.
    settle(attempt, { phase: "confirmed", optionId, projection });
  }

  // An authoritative voter-authorized check supersedes the entire projection;
  // never merge speculative counts into the server snapshot.
  const checkedResults = useMemo(() => {
    const optionIds = new Set(poll.options.map((option) => option.id));
    return (known?.voted ? known.results : []).filter((row) =>
      optionIds.has(row.id),
    );
  }, [known, poll.options]);

  const projection =
    !uncertain && (pending || receipt?.phase === "confirmed")
      ? (receipt?.projection ?? null)
      : null;
  const isProjected = checkedResults.length === 0 && projection !== null;
  const visibleRows =
    checkedResults.length > 0
      ? checkedResults
      : (projection ??
        // Keep public live counts behind the choice until a vote is submitted.
        // A publicly readable closed tally may be shown immediately.
        (poll.status === "closed" || voted ? (publicResults ?? []) : []));
  const displayResults = new Map(visibleRows.map((row) => [row.id, row]));
  const showCounts = displayResults.size > 0;
  const awaitingResults =
    !showCounts && (pending || (voted && check.isFetching));
  const reportedTotal = visibleRows.find(
    (row) => row.total_votes != null,
  )?.total_votes;
  const total =
    reportedTotal ??
    (showCounts && poll.options.every((option) => displayResults.has(option.id))
      ? [...displayResults.values()].reduce(
          (sum, row) => sum + row.vote_count,
          0,
        )
      : null);

  return {
    receipt,
    check,
    pending,
    voted,
    uncertain,
    locallyClosed,
    selected,
    canVote,
    displayResults,
    showCounts,
    awaitingResults,
    isProjected,
    total,
    cast,
    reconcile,
  };
}
