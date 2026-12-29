"use client";
import { useMe } from "@/api/auth/hooks";
import { usePoll } from "@/api/poll/hooks";
import { formatOpens } from "@/lib/helpers/service";
import {
  ArrowLeftIcon,
  ChartBarIcon,
  GlobeIcon,
  LockIcon,
  PencilSimpleIcon,
  DetectiveIcon,
  UsersIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import axios from "axios";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { parseTabFromHash, TAB_TO_HASH } from "../helper";
import Notice from "./component/Notice";
import PollBanner from "./component/PollBanner";
import PollSidebar from "./component/Sidebar";
import OverviewTab from "./tabs/Overview";
import VoterRollTab from "./tabs/VoterRoll";
import type { DetailTab } from "./types";

/* ------------------------------------------------------------------ */
/*  Main Page Component                                               */
/* ------------------------------------------------------------------ */

import PollDetailSkeleton from "@/components/skeletons/PollDetailSkeleton";
import { STATUS_LABEL } from "@/lib/types";
import { useParams } from "next/navigation";
import { STATUS_PILL } from "../style";
const PollModal = dynamic(
  () =>
    import("@/components/dashboard/modals/PollModal").then((m) => m.PollModal),
  { ssr: false },
);

function subscribeHash(fn: () => void) {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
}
export function PollDetail() {
  const { pollId } = useParams<{ pollId: string }>();
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );

  const id = Number(pollId);
  const isValidId =
    typeof pollId === "string" &&
    /^\d+$/.test(pollId) &&
    Number.isSafeInteger(id) &&
    id > 0;

  const {
    data: poll,
    isLoading,
    isError,
    error,
  } = usePoll(isValidId ? id : NaN);
  const {
    data: me,
    isLoading: isMeLoading,
    isError: isMeError,
    refetch: refetchMe,
  } = useMe();
  const [editingId, setEditingId] = useState<number | null>(null);
  const editOpen = editingId === id;

  const isPrivate = Boolean(poll?.private);
  const activeTab = parseTabFromHash(hash, isPrivate);

  function setActiveTab(tab: DetailTab) {
    const nextHash = TAB_TO_HASH[tab];
    if (hash === nextHash) return;
    window.history.replaceState(window.history.state, "", nextHash);
    window.dispatchEvent(new Event("hashchange"));
  }

  if (!isValidId) return <Notice message="Poll not found." />;
  if (isLoading || isMeLoading) return <PollDetailSkeleton />;

  if (isError || !poll) {
    const status = axios.isAxiosError(error)
      ? error.response?.status
      : undefined;
    return (
      <Notice
        message={
          status === 404
            ? "Poll not found, or you don't have access to it."
            : "Couldn't load this poll. Please try again."
        }
      />
    );
  }

  if (isMeError) {
    return (
      <div
        role="alert"
        className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-xl border border-line bg-card p-6 text-center shadow-card"
      >
        <p className="text-sm text-ink">
          Couldn&apos;t verify your account. Please try again.
        </p>
        <button
          type="button"
          onClick={() => void refetchMe()}
          className="rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-deep"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!me?.id || me.id !== poll.creator_id)
    return <Notice message="You do not have access to this poll." />;
  const opensLabel = formatOpens(poll.opens_at);
  const statusStyle = STATUS_PILL[poll.status];

  const tabs: { key: DetailTab; label: string; icon: PhosphorIcon }[] = [
    { key: "overview", label: "Overview", icon: ChartBarIcon },
    ...(isPrivate
      ? [{ key: "roll" as DetailTab, label: "Voter roll", icon: UsersIcon }]
      : []),
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 1 : -1;
    const next = tabs[(index + step + tabs.length) % tabs.length];
    setActiveTab(next.key);
    document.getElementById(`poll-tab-${next.key}`)?.focus();
  };

  const currentTab: DetailTab =
    activeTab === "roll" && isPrivate ? "roll" : "overview";

  return (
    <section className="mx-auto w-full max-w-6xl pb-10">
      {/* Breadcrumb: just a back link on mobile, full trail from sm up */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-[12px] text-muted"
      >
        <Link
          href="/dashboard/polls"
          className="inline-flex items-center gap-1.5 rounded-md py-1 transition hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Polls
        </Link>
        <span aria-hidden="true" className="hidden text-[#c9d0c6] sm:inline">
          /
        </span>
        <span className="hidden min-w-0 truncate text-ink sm:inline">
          {poll.title}
        </span>
      </nav>

      {/* Banner */}
      <div className="mt-3 sm:mt-4">
        <PollBanner poll={poll} />
      </div>

      {/* Header: meta, title, owner action */}
      <header className="mt-6 sm:mt-8">
        <div className="min-w-0">
          {/* One colour-coded status chip; everything else stays quiet */}
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 text-[12px] text-muted">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${statusStyle.pill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
              {STATUS_LABEL[poll.status]}
            </span>

            <span className="inline-flex items-center gap-1.5">
              {isPrivate ? (
                <LockIcon className="h-3.5 w-3.5" />
              ) : (
                <GlobeIcon className="h-3.5 w-3.5" />
              )}
              {isPrivate ? "Private" : "Public"}
            </span>

            {poll.anonymous && (
              <span className="inline-flex items-center gap-1.5">
                <DetectiveIcon className="h-3.5 w-3.5" />
                Anonymous
              </span>
            )}

            {opensLabel && <span className="text-soft">{opensLabel}</span>}
          </div>

          <div className="mt-3">
            <h1 className="min-w-0 wrap-break-word font-display text-[clamp(1.75rem,4vw,2.9rem)] font-semibold leading-[1.12] tracking-tighter text-ink">
              {poll.title}
              <button
                type="button"
                aria-label="Edit poll"
                title="Edit poll"
                onClick={() => setEditingId(id)}
                className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg align-middle text-muted transition-colors hover:bg-forestTint hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30"
              >
                <PencilSimpleIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </h1>
          </div>

          {poll.tags && poll.tags.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-muted">
              {poll.tags.map((tag) => (
                <li key={tag} className="rounded-md bg-surface px-2 py-1">
                  #{tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {/* Tabs */}
      <div className="mt-7 border-b border-line sm:mt-9">
        <div
          role="tablist"
          aria-label="Poll sections"
          className="-mb-px flex gap-1 overflow-x-auto"
        >
          {tabs.map((tab, index) => {
            const isActive = currentTab === tab.key;
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                id={`poll-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`poll-panel-${tab.key}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`relative inline-flex shrink-0 items-center gap-2 px-4 py-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest/30 ${
                  isActive ? "text-forest" : "text-muted hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-forest" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content grid */}
      <div className="mt-6 grid gap-5 sm:mt-7 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)] lg:gap-6">
        <div
          key={`tab-${currentTab}`}
          id={`poll-panel-${currentTab}`}
          role="tabpanel"
          aria-labelledby={`poll-tab-${currentTab}`}
          className="min-w-0"
        >
          {currentTab === "roll" ? (
            <VoterRollTab poll={poll} />
          ) : (
            <OverviewTab poll={poll} />
          )}
        </div>

        <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <PollSidebar
            poll={poll}
            onSwitchToRoll={() => setActiveTab("roll")}
          />
        </div>
      </div>

      {editOpen && (
        <PollModal open onClose={() => setEditingId(null)} poll={poll} />
      )}
    </section>
  );
}
