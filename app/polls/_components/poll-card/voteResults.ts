import { type OptionResult, type Poll } from "@/services/poll/types";

export type VoteCheck = {
  voted: boolean;
  optionId: string | null;
  results: OptionResult[];
};

// Only use complete counts provided by a public poll endpoint. Respect an
// explicit results restriction; missing counts must not become zero votes.
export function getPublicResults(poll: Poll): OptionResult[] | null {
  if (
    poll.private ||
    poll.results_visible === false ||
    !poll.options.length ||
    !poll.options.every(
      ({ vote_count }) =>
        typeof vote_count === "number" &&
        Number.isSafeInteger(vote_count) &&
        vote_count >= 0
    )
  )
    return null;

  const total = poll.options.reduce(
    (sum, option) => sum + option.vote_count!,
    0
  );
  if (!Number.isSafeInteger(total)) return null;

  return poll.options.map((option) => ({
    id: option.id,
    vote_count: option.vote_count!,
    total_votes: total,
    percentage: total > 0 ? (option.vote_count! / total) * 100 : 0,
  }));
}

export function projectVote(
  snapshot: OptionResult[] | null,
  optionId: string
): OptionResult[] | null {
  if (!snapshot || !snapshot.some((row) => row.id === optionId)) return null;

  const total = (snapshot[0]?.total_votes ?? 0) + 1;
  if (!Number.isSafeInteger(total)) return null;

  return snapshot.map((row) => {
    const count = row.vote_count + Number(row.id === optionId);
    return {
      id: row.id,
      vote_count: count,
      total_votes: total,
      percentage: (count / total) * 100,
    };
  });
}

export function decodeCheck(
  data: import("@/services/poll/types").VoteCheck,
  pollId: number
): VoteCheck | null {
  if (data === null) return { voted: false, optionId: null, results: [] };
  if (data.some((row) => row.poll_id !== pollId)) return null;
  return {
    voted: data.length > 0,
    optionId: null,
    results: data.map(({ id, vote_count, percentage, total_votes }) => ({
      id,
      vote_count,
      percentage,
      total_votes: total_votes ?? null,
    })),
  };
}
