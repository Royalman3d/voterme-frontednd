import type { PrivateBallot, PrivatePollPasskeys } from "./types";

import { votesApi } from "../votes/routes";
import { pollsApi } from "./routes";
import { VoteReceipt } from "../votes/types";

export async function unlockPrivateBallot(
  pollId: number,
  credentials: PrivatePollPasskeys
): Promise<PrivateBallot> {
  const { poll } = await pollsApi.getPrivatePoll(pollId, credentials);

  if (poll.id !== pollId) {
    throw new Error("Private ballot ID mismatch.");
  }

  return {
    ...poll,
    options: [...poll.options].sort((a, b) => a.position - b.position),
  };
}

export async function submitPrivateVote(
  pollId: number,
  optionId: string,
  credentials: PrivatePollPasskeys,
): Promise<VoteReceipt> {
  const response = await votesApi.vote(pollId, {
    option_id: optionId,
    idfx: credentials.identifier,
    code: credentials.code,
  });

  return response.vote;
}

export type { PrivateBallot, PrivatePollPasskeys } from "./types";
