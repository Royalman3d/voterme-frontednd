"use client";
import type { Poll } from "@/api/poll/types";
import { useVoterRoll } from "@/api/votes/hooks";
import { RollStatus, VoterRoll } from "@/api/votes/types";
import {
  CheckIcon,
  CopyIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { DASHBOARD_CARD, VOTER_STATUS_BADGE } from "../../style";
import AddParticipantsModal from "../component/modal/AddParticipantsModal";

function VoterRollTab({ poll }: { poll: Poll }) {
  const {
    data: entries,
    isLoading: rollLoading,
    isError,
    refetch,
  } = useVoterRoll(Number(poll.id));
  const rawEntries = useMemo(
    () =>
      (entries ?? []).map((entry) => ({
        ...entry,
        status: entry.voted
          ? ("voted" as const)
          : (entry.status ?? ("pending" as const)),
      })),
    [entries],
  );
  const [addOpen, setAddOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | RollStatus>("all");
  const [copiedId, setCopiedId] = useState<string | number | null>(null);
  const [fallbackInvite, setFallbackInvite] = useState<{
    identifier: string;
    url: string;
  } | null>(null);

  const filteredEntries = useMemo(
    () =>
      rawEntries
        ?.filter((entry) => {
          const matchesStatus =
            statusFilter === "all" || entry.status === statusFilter;
          const q = query.trim().toLowerCase();
          const matchesQuery = !q || entry.identifier.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        })
        .sort((a, b) => Number(Boolean(b.voted)) - Number(Boolean(a.voted))),
    [rawEntries, query, statusFilter],
  );

  const stats = useMemo(() => {
    return {
      total: rawEntries?.length || 0,
      voted: rawEntries?.filter((e) => e.status === "voted").length || 0,
      pending: rawEntries?.filter((e) => e.status === "pending").length || 0,
      blocked: rawEntries?.filter((e) => e.status === "blocked").length || 0,
      active: rawEntries?.filter((e) => e.status === "active").length || 0,
    };
  }, [rawEntries]);

  const handleCopyInvite = async (entry: VoterRoll) => {
    const url = `${window.location.origin}/polls/${poll.id}/private?idfx=${encodeURIComponent(
      entry.identifier,
    )}`;
    try {
      await navigator.clipboard.writeText(url);
      setFallbackInvite(null);
    } catch {
      setFallbackInvite({ identifier: entry.identifier, url });
      return;
    }
    setCopiedId(entry.identifier);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (isError)
    return (
      <button type="button" onClick={() => void refetch()}>
        Couldn’t load voters. Retry
      </button>
    );
  if (rollLoading) {
    return (
      <div className="flex h-32 items-center justify-center text-[12px] text-muted">
        Loading voter roll…
      </div>
    );
  }

  return (
    <section className={`${DASHBOARD_CARD} overflow-hidden`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5 sm:px-8">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[1.25rem] font-semibold tracking-[-0.03em] text-ink">
              Eligible Electorate
            </h2>
            <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
              {stats.total} issued
            </span>
          </div>
          <p className="mt-1 text-[12px] text-muted">
            Each voter receives an individual passkey.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-[12px] font-semibold text-white shadow-xs transition hover:opacity-95"
        >
          <KeyIcon className="h-3.5 w-3.5" />
          Add participants
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 divide-x divide-y divide-line border-b bg-surface/60 sm:grid-cols-4 sm:divide-y-0">
        <div className="px-6 py-3.5">
          <p className="text-[11px] text-soft">Voted</p>
          <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-[#386447]">
            {stats.voted}
          </p>
        </div>
        <div className="px-6 py-3.5">
          <p className="text-[11px] text-soft">Awaiting vote</p>
          <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-ink">
            {stats.active}
          </p>
        </div>
        <div className="px-6 py-3.5">
          <p className="text-[11px] text-soft">Pending</p>
          <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-muted">
            {stats.pending}
          </p>
        </div>
        <div className="px-6 py-3.5">
          <p className="text-[11px] text-soft">Blocked keys</p>
          <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-red-700">
            {stats.blocked}
          </p>
        </div>
      </div>

      {fallbackInvite && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-6 py-3 text-[12px] text-ink sm:px-8"
        >
          <span className="text-muted">
            Clipboard unavailable. Copy invite link for{" "}
            <strong className="font-mono">{fallbackInvite.identifier}</strong>:
          </span>
          <input
            type="text"
            readOnly
            value={fallbackInvite.url}
            aria-label="Invite link to copy manually"
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-48 flex-1 rounded-lg border border-line bg-white px-2.5 py-1 font-mono text-[11px] text-ink"
          />
          <button
            type="button"
            onClick={() => setFallbackInvite(null)}
            className="text-[11px] font-semibold text-muted hover:text-ink"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-3.5 sm:px-8">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by ID or voter…"
            className="w-full rounded-xl border border-line bg-white py-1.5 pl-8.5 pr-3 text-[12px] text-ink outline-none transition"
          />
        </div>

        <div className="flex max-w-full overflow-x-auto items-center gap-1 rounded-xl border border-line bg-surface p-1">
          {(["all", "voted", "active", "pending", "blocked"] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
                  statusFilter === status
                    ? "bg-white text-ink shadow-xs"
                    : "text-muted hover:text-ink"
                }`}
              >
                {status}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Roll List */}
      {rawEntries?.length === 0 ? (
        <div className="px-6 py-12 text-center sm:px-8">
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-forestTint text-[#386447]">
            <UsersIcon className="h-4 w-4" />
          </div>
          <p className="mt-3 text-[13px] font-semibold text-ink">
            No passkeys loaded in this preview
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-muted">
            Issue invitation IDs, generate access codes, or import your CSV
            electorate list in the dedicated Voter Roll workspace.
          </p>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-[12px] font-semibold text-[#326343] transition hover:border-forest hover:text-forest"
          >
            Add participants
          </button>
        </div>
      ) : filteredEntries?.length === 0 ? (
        <div className="px-6 py-10 text-center text-[12px] text-muted">
          No voters match your current filter.
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {filteredEntries.map((entry) => {
            const badge =
              VOTER_STATUS_BADGE[
                entry.voted ? "voted" : entry.status || "pending"
              ];
            const isCopied = copiedId === entry.identifier;
            return (
              <li
                key={entry.identifier}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-surface/40 sm:px-8"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-mono text-[12px] font-semibold text-ink">
                      {entry.identifier}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {entry.added_at && (
                    <span className="hidden font-mono text-[11px] text-soft sm:inline">
                      {new Date(entry.added_at).toLocaleDateString()}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(entry)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-muted transition hover:border-forest hover:text-forest"
                  >
                    {isCopied ? (
                      <>
                        <CheckIcon
                          weight="fill"
                          className="h-3 w-3 text-[#386447]"
                        />
                        Copied
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-3 w-3" />
                        Invite link
                      </>
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {addOpen && (
        <AddParticipantsModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          pollId={poll.id}
        />
      )}
    </section>
  );
}

export default VoterRollTab;
