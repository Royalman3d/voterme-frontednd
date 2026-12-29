import type { Poll, PollOption } from "../../services/poll/types";

export function formatCloses(closesAt: string | null): string {
  if (!closesAt) return "No close date";
  const d = new Date(closesAt);
  if (Number.isNaN(d.getTime())) return "No close date";
  const now = new Date();
  if (d.getTime() < now.getTime()) return "Closed";
  const days =
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
    86_400_000;
  if (days <= 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  if (days < 30) return `Closes in ${days} days`;
  return `Closes ${d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  })}`;
}

export function totalVotes(poll: Poll): number {
  return (
    poll.total_votes ??
    poll.options.reduce((sum, o) => sum + (o.vote_count ?? 0), 0)
  );
}

export function formatOpens(opensAt: string | null): string | null {
  if (!opensAt) return null;
  const d = new Date(opensAt);
  if (Number.isNaN(d.getTime())) return null;
  if (d.getTime() <= Date.now()) return null; // already open
  return `Opens ${d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })}`;
}

export const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function dateLabel(value: string | null | undefined) {
  if (!value || !Number.isFinite(Date.parse(value))) return null;
  return DATE_FORMAT.format(new Date(value));
}

export function optionVoteCount(o: PollOption): number {
  return Number(o.vote_count || 0);
}

export function optionPercentage(o: PollOption, total: number): number {
  if (o.percentage !== undefined && o.percentage !== null) {
    const v = Number(o.percentage);
    return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0;
  }
  return total > 0 ? (optionVoteCount(o) / total) * 100 : 0;
}

export const optionVotes = optionVoteCount;

export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(v: string): string | null {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
