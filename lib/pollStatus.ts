import type { Poll, PollStatus } from "@/services/poll/typestypes";
type Schedule = Pick<Poll, "opens_at" | "closes_at" | "status">;
export function effectiveStatus(p: Schedule, now: number): PollStatus {
  if (p.status === "draft" || p.status === "archived" || p.status === "closed")
    return p.status;
  if (p.closes_at && Date.parse(p.closes_at) <= now) return "closed";
  if (p.opens_at && Date.parse(p.opens_at) > now) return "scheduled";
  return "open";
}
export function withStatus<T extends Schedule>(p: T, now: number): T {
  const status = effectiveStatus(p, now);
  return status === p.status ? p : { ...p, status };
}
