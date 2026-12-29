import type { PrivateBallot } from "@/services/poll/privateBallot";

export function dateMs(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

export function ballotAvailability(
  poll: PrivateBallot,
  now: number
): "open" | "scheduled" | "closed" | "unavailable" {
  const opens = dateMs(poll.opens_at);
  const closes = dateMs(poll.closes_at);

  if (poll.status === "closed" || (closes !== null && now >= closes)) {
    return "closed";
  }
  if (poll.status === "draft" || poll.status === "archived") {
    return "unavailable";
  }
  if (poll.status === "scheduled" || (opens !== null && opens > now)) {
    return "scheduled";
  }
  if (poll.options.length < 2 || poll.status !== "open") {
    return "unavailable";
  }
  return "open";
}

// Called only after unlock in the browser. No server/client date mismatch.
export function formatBallotDate(value: number, includeSeconds = false) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: includeSeconds ? "medium" : "short",
  });
}

export function formatTimeLeft(closes: number, now: number) {
  const ms = closes - now;
  if (ms <= 0) return "Voting has closed";

  const mins = Math.ceil(ms / 60_000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const minutes = mins % 60;

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}
