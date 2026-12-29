"use client";
import {
  ChartBarHorizontalIcon,
  MagnifyingGlassIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { pollCollection } from "./pollCollection";

import { useDeletePoll, useMyPolls } from "@/api/poll/hooks";
import DeletePollAction from "@/components/dashboard/forms/DeletePollAction";
import { PollRow } from "@/components/dashboard/lists/PollRow";
import dynamic from "next/dynamic";
import { type Tab, TABS } from "./tabs";

const PollModal = dynamic(
  () =>
    import("@/components/dashboard/modals/PollModal").then((m) => m.PollModal),
  { ssr: false },
);

const FETCH_LIMIT = 100;

export function PollsList({ create = false }: { create?: boolean } = {}) {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useMyPolls({
    limit: FETCH_LIMIT,
  });
  const myPolls = data ?? [];
  type Poll = (typeof myPolls)[number];

  const [editor, setEditor] = useState<
    { kind: "create" } | { kind: "edit"; poll: Poll } | null
  >(create ? { kind: "create" } : null);
  const [deletePoll, setDeletePoll] = useState<Poll | null>(null);
  const [tab, setTab] = useState<Tab>("All");
  const [search, setSearch] = useState("");
  const deletion = useDeletePoll();

  function closeEditor() {
    setEditor(null);
    if (create) router.replace("/dashboard/polls");
  }

  function closeDeleteModal() {
    if (deletion.isPending) return;
    setDeletePoll(null);
    deletion.reset();
  }

  async function confirmDelete() {
    if (!deletePoll || deletion.isPending) return;
    try {
      await deletion.mutateAsync(deletePoll.id);
      setDeletePoll(null);
    } catch {
      // The mutation error is displayed by DeletePollAction.
    }
  }

  const { counts, filtered } = pollCollection(myPolls, tab, search);

  const content = isLoading ? (
    <section className="mx-auto w-full max-w-6xl">
      <div className="animate-pulse space-y-5">
        <div className="h-10 w-48 rounded-xl bg-[#e6ebe3]" />
        <div className="h-4 w-72 rounded-full bg-[#e6ebe3]" />
        <div className="h-11 w-full rounded-xl bg-[#e6ebe3]" />
        <div className="h-96 w-full rounded-card bg-[#e6ebe3]" />
      </div>
    </section>
  ) : isError && !data ? (
    <section className="mx-auto w-full max-w-6xl">
      <div className="rounded-card border border-red-200 bg-red-50 px-6 py-6 text-sm text-red-800">
        <p className="font-semibold">Couldn&apos;t load your polls.</p>
        <p className="mt-1 text-red-700">Check your connection and retry.</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-xl bg-forest px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-deep"
        >
          Retry
        </button>
      </div>
    </section>
  ) : (
    <section className="mx-auto w-full max-w-6xl">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-ink">
            Polls
          </h1>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            {counts.All} {myPolls.length === FETCH_LIMIT ? "loaded" : "total"} ·{" "}
            {counts.Live} live · {counts.Closed} closed
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditor({ kind: "create" })}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-forest-deep"
        >
          <PlusIcon className="h-4 w-4" weight="bold" />
          New poll
        </button>
      </div>

      {isError && (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
        >
          <span>Couldn&apos;t refresh your polls. Showing cached data.</span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="shrink-0 font-semibold hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* List card */}
      <div className="mt-9 overflow-hidden rounded-card border border-line bg-card shadow-card">
        {/* Search + tabs */}
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <div className="relative min-w-48 flex-1">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ba49a]" />
            <input
              type="search"
              placeholder="Search by title"
              aria-label="Search polls by title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface pl-10 pr-4 text-xs text-ink outline-none transition focus:ring-4 focus:ring-forest/6"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((t) => {
              const active = t === tab;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  aria-pressed={active}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                    active
                      ? "bg-forestTint text-forest shadow-[inset_0_0_0_1px_#dce9dc]"
                      : "text-muted hover:bg-surface hover:text-ink"
                  }`}
                >
                  {t}
                  <span className="ml-1.5 text-[11px] tabular-nums text-soft">
                    {counts[t]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-line">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-forestTint text-[#386447]">
                <ChartBarHorizontalIcon className="h-5 w-5" />
              </div>
              <p className="text-[13px] text-muted">
                {myPolls.length === 0
                  ? "You haven't created any polls yet."
                  : "No polls match this filter."}
              </p>
              {myPolls.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setEditor({ kind: "create" })}
                  className="text-[12px] font-semibold text-[#326343] transition hover:text-forest"
                >
                  Create your first poll
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setTab("All");
                  }}
                  className="text-[12px] font-semibold text-[#326343] transition hover:text-forest"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden gap-4 border-b border-line bg-surface/60 px-5 py-2.5 text-[11px] font-semibold text-soft md:grid md:grid-cols-[104px_1fr_80px_20px_36px]">
                <div>Status</div>
                <div>Poll</div>
                <div className="text-right">Votes</div>
                <div />
                <div />
              </div>

              <ul className="divide-y divide-line">
                {filtered.map((poll) => (
                  <li key={poll.id}>
                    <PollRow
                      poll={poll}
                      onEdit={() => setEditor({ kind: "edit", poll })}
                      onDelete={() => {
                        deletion.reset();
                        setDeletePoll(poll);
                      }}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {filtered.length > 0 && (
        <p className="mt-3 px-1 text-[11px] text-soft">
          Showing {filtered.length} of {myPolls.length}. Open a poll to see
          results, edit it, or manage access.
        </p>
      )}
    </section>
  );

  return (
    <>
      {content}
      {editor && (
        <PollModal
          open
          poll={editor.kind === "edit" ? editor.poll : undefined}
          onClose={closeEditor}
          onSaved={closeEditor}
        />
      )}
      {deletePoll && (
        <DeletePollAction
          title={deletePoll.title}
          closeDeleteModal={closeDeleteModal}
          handleDelete={confirmDelete}
          deletion={deletion}
        />
      )}
    </>
  );
}
