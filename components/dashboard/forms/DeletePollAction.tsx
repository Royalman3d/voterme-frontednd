"use client";

import { CircleNotchIcon, TrashIcon } from "@phosphor-icons/react";
import type { UseMutationResult } from "@tanstack/react-query";
import { useEffect, useId, useRef } from "react";

interface DeletePollActionProps {
  title: string;
  deletion: Pick<UseMutationResult, "isPending" | "isError">;
  closeDeleteModal: () => void;
  handleDelete: () => void;
}

const DeletePollAction = ({
  title,
  deletion,
  closeDeleteModal,
  handleDelete,
}: DeletePollActionProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const { isPending, isError } = deletion;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const handleClose = () => {
    if (!isPending) closeDeleteModal();
  };

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={isPending}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;

        const rect = event.currentTarget.getBoundingClientRect();

        const outside =
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom;

        if (outside) handleClose();
      }}
      className="m-auto w-[calc(100%_-_2rem)] max-w-sm max-h-[calc(100dvh_-_2rem)] overflow-y-auto rounded-xl border border-line bg-card p-6 shadow-sm backdrop:bg-black/35 backdrop:backdrop-blur-[2px]"
    >
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-red-600">
        <TrashIcon className="h-5 w-5" />
      </div>

      <h2
        id={titleId}
        className="mt-4 text-lg font-semibold tracking-tight text-ink"
      >
        Delete poll?
      </h2>

      <p
        id={descriptionId}
        className="mt-2 wrap-break-word text-[13px] leading-6 text-muted"
      >
        <span className="font-semibold text-ink">{title}</span> and all its
        votes and participant records will be permanently deleted. This cannot
        be undone.
      </p>

      {isError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-700"
        >
          Couldn&apos;t delete this poll. Please try again.
        </div>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          autoFocus
          disabled={isPending}
          onClick={handleClose}
          className="rounded-xl border border-line px-4 py-2.5 text-xs font-semibold text-muted transition hover:bg-surface disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={handleDelete}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <CircleNotchIcon className="h-3.5 w-3.5 motion-safe:animate-spin" />
              Deleting...
            </>
          ) : (
            "Delete poll"
          )}
        </button>
      </div>
    </dialog>
  );
};

export default DeletePollAction;
