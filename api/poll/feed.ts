import { isAxiosError } from "axios";
import { pollsApi } from "./routes";
import type { Poll } from "./types";

export type FeedPoll = Poll;

export const PAGE_SIZE = 4;

export type FeedPage = {
  items: Poll[];
  nextOffset: number | null;
};

export function parsePriorityId(
  id: string | string[] | undefined
): number | null {
  const value = typeof id === "string" && /^\d+$/.test(id) ? Number(id) : NaN;
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function readDate(value: string | null | undefined): number | null {
  if (!value) return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : null;
}

// Serialize only public fields. The card merges voter-specific results locally.
function publicPoll(p: Poll, now: number): Poll | null {
  if (p.private || p.status === "draft" || p.status === "archived") return null;

  const opens = readDate(p.opens_at);
  const closes = readDate(p.closes_at);

  const status: Poll["status"] =
    p.status === "closed" || (closes !== null && closes <= now)
      ? "closed"
      : p.status === "scheduled" || (opens !== null && opens > now)
      ? "scheduled"
      : "open";

  const options = [...p.options].sort((a, b) => a.position - b.position);

  return {
    ...p,
    options,
    id: p.id,
    question: p.question,
    category: p.category,
    context: p.context ?? null,
    thumb_url: p.thumb_url ?? null,
    tags: p.tags ?? [],
    status,
    anonymous: p.anonymous,
    opens_at: p.opens_at ?? null,
    closes_at: p.closes_at ?? null,
  };
}

export async function fetchFeedPage(
  offset = 0,
  signal?: AbortSignal
): Promise<FeedPage> {
  signal?.throwIfAborted();

  const rows = await pollsApi.list({
    limit: PAGE_SIZE,
    offset,
  }, signal);

  signal?.throwIfAborted();

  const now = Date.now();

  return {
    items: rows
      .map((row) => publicPoll(row, now))
      .filter((poll): poll is Poll => poll !== null),

    // Advance by the original batch size, not the filtered public rows.
    nextOffset: rows.length < PAGE_SIZE ? null : offset + rows.length,
  };
}

export async function fetchPriorityPoll(
  id: number,
  signal?: AbortSignal
): Promise<Poll | null> {
  signal?.throwIfAborted();

  try {
    const raw = await pollsApi.get(id, signal);
    signal?.throwIfAborted();

    const poll = publicPoll(raw, Date.now());
    return poll?.id === id ? poll : null;
  } catch (error) {
    signal?.throwIfAborted();

    if (
      isAxiosError(error) &&
      error.response &&
      [401, 403, 404].includes(error.response.status)
    ) {
      return null;
    }

    throw error;
  }
}
