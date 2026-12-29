import type { PollListParams } from "./poll/types";

const AUTH_ME = ["auth", "me"] as const;
const voteCheck = (id: number) => ["votes", "check", id] as const;

export const queryKeys = {
  // Compatibility alias: there is only one cache entry for the current user.
  me: AUTH_ME,
  polls: {
    all: ["polls"] as const,
    list: (params: PollListParams) => ["polls", "list", params] as const,
    detail: (id: number) => ["polls", "detail", id] as const,
    my: (params: PollListParams) => ["polls", "me", params] as const,
    byCreator: (id: string, params: PollListParams) =>
      ["polls", "creator", id, params] as const,
    filtered: (params: Record<string, unknown>) =>
      ["polls", "filter", params] as const,
    feed: ["polls", "feed"] as const,
    priority: (id: number | null) => ["polls", "priority", id] as const,
  },
  user: {
    all: ["users"] as const,
    me: ["users", "me"] as const,
  },
  votes: {
    all: ["votes"] as const,
    check: voteCheck,
    roll: (pollId: number) => ["votes", "roll", pollId] as const,
    receipt: (pollId: number, viewerKey?: string) =>
      viewerKey && viewerKey !== "anonymous"
        ? (["votes", "receipt", pollId, viewerKey] as const)
        : (["votes", "receipt", pollId] as const),
    // Compatibility for earlier useCheckVote callers with a blank option ID.
    vote: ({ pollId, optionId }: { pollId: number; optionId: string }) =>
      optionId === "" ? voteCheck(pollId) : ["votes", "vote", pollId, optionId] as const,
  },
  auth: {
    me: AUTH_ME,
    visit: ["auth", "visit"] as const,
  },
};
