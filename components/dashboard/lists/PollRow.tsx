"use client";

import {
  ArrowUpRightIcon,
  DotsThreeVerticalIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { Poll } from "@/services/poll/typestypes";
import { STATUS_PILL } from "@/app/dashboard/_ui/style";
import { formatCloses, totalVotes } from "@/lib/helpers/service";
import { STATUS_LABEL } from "@/lib/types";

export function PollRow({
  poll,
  onEdit,
  onDelete,
}: {
  poll: Poll;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const meta = STATUS_PILL[poll.status];
  const label = STATUS_LABEL[poll.status];
  const votes =
    poll.total_votes ??
    (poll.options?.length &&
      poll.options.every((option) => option.vote_count != null)
      ? totalVotes(poll)
      : null);

  const href = `/dashboard/polls/${poll.id}`;

  return (
    <div className="flex items-center pr-3 transition-colors hover:bg-surface md:pr-5">
      <Link
        href={href}
        className="group grid min-w-0 flex-1 grid-cols-[1fr_20px] items-center gap-4 px-4 py-4 transition-colors hover:bg-surface md:grid-cols-[104px_1fr_80px_20px] md:px-5"
      >
        <div className="hidden md:block">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            {label}
          </span>
        </div>

        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold text-ink">
            {poll.title}
          </div>

          <div className="mt-0.5 text-[11px] text-muted">
            <span className="md:hidden">{label} · </span>
            {poll.private ? "Private" : "Public"} ·{" "}
            {formatCloses(poll.closes_at)}
          </div>
        </div>

        <div className="hidden text-right text-[13px] tabular-nums text-ink md:block">
          {votes?.toLocaleString() ?? "—"}
        </div>
      </Link>

      <PollActions
        title={poll.title}
        href={href}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}

function PollActions({
  title,
  href,
  onEdit,
  onDelete,
}: {
  title: string;
  href: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const [position, setPosition] = useState<{
    top: number;
    right: number;
  } | null>(null);

  const open = position !== null;

  useEffect(() => {
    if (!open) return;

    const close = () => setPosition(null);

    const outside = (event: PointerEvent) => {
      const target = event.target as Node;

      if (
        !panel.current?.contains(target) &&
        !trigger.current?.contains(target)
      ) {
        close();
      }
    };

    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        trigger.current?.focus();
      }
    };

    panel.current
      ?.querySelector<HTMLElement>("a, button")
      ?.focus({ preventScroll: true });

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);

    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const toggle = () => {
    if (open) {
      setPosition(null);
      return;
    }

    const rect = trigger.current?.getBoundingClientRect();

    if (!rect) return;

    setPosition({
      top:
        rect.bottom + 151 > window.innerHeight
          ? Math.max(8, rect.top - 151)
          : rect.bottom + 6,
      right: Math.max(8, window.innerWidth - rect.right),
    });
  };

  const item =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-ink hover:bg-surface focus-visible:outline-forest";

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={`Actions for ${title}`}
        aria-expanded={open}
        onClick={toggle}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-forestTint hover:text-forest focus-visible:outline-forest"
      >
        <DotsThreeVerticalIcon size={18} weight="bold" />
      </button>

      {position &&
        createPortal(
          <div
            ref={panel}
            style={position}
            role="group"
            className="fixed z-100 w-44 rounded-xl border border-line bg-card p-1.5 shadow-sm"
            aria-label={`Actions for ${title}`}
          >
            <Link
              href={href}
              onClick={() => setPosition(null)}
              className={item}
            >
              <ArrowUpRightIcon size={15} />
              Open poll
            </Link>

            <button
              type="button"
              onClick={() => {
                setPosition(null);
                onEdit();
              }}
              className={item}
            >
              <PencilSimpleIcon size={15} />
              Edit poll
            </button>

            <div className="my-1 border-t border-line" />

            <button
              type="button"
              onClick={() => {
                setPosition(null);
                onDelete();
              }}
              className={`${item} text-red-600! hover:bg-red-50!`}
            >
              <TrashIcon size={15} />
              Delete poll
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
