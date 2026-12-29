"use client";

import { OffsetButton } from "@/components/ui/OffsetButton";
import { XIcon } from "@phosphor-icons/react";
import { Basics } from "./poll-editor/Basics";
import { secondary, type Props } from "./poll-editor/model";
import { Options } from "./poll-editor/Options";
import { Preview } from "./poll-editor/Preview";
import { Question } from "./poll-editor/Question";
import { Rules } from "./poll-editor/Rules";
import { Schedule } from "./poll-editor/Schedule";
import { usePollEditor } from "./poll-editor/usePollEditor";
// Mount a fresh editing session on open. Refetches don't erase an active draft.
export function PollModal({ open, ...props }: Props) {
  return open ? <PollEditor key={props.poll?.id ?? "new"} {...props} /> : null;
}

function PollEditor({ poll, onSaved, onClose }: Omit<Props, "open">) {
  const editor = usePollEditor({ poll, onSaved, onClose });
  const {
    dialog,
    titleId,
    form,
    busy,
    action,
    changed,
    submit,
    serverError,
    warning,
    requestClose,
  } = editor;
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        void requestClose();
      }}
      className="m-auto h-dvh max-h-dvh w-full max-w-none overflow-hidden border-0 bg-white p-0 text-stone-950 shadow-sm backdrop:bg-[#11261b]/60 sm:h-auto sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:max-w-5xl sm:rounded-xl"
    >
      <form
        className="flex h-full max-h-dvh flex-col sm:max-h-[92dvh]"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        noValidate
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-stone-200 px-5 py-4 sm:px-7 sm:py-5">
          <h2
            id={titleId}
            className="font-display text-2xl font-semibold tracking-tight"
          >
            {poll ? "Edit poll" : "New poll"}
          </h2>
          <button
            type="button"
            aria-label="Close editor"
            disabled={busy}
            onClick={() => void requestClose()}
            className="grid size-10 place-items-center rounded-xl hover:bg-stone-100 disabled:opacity-40"
          >
            <XIcon size={20} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[58%_42%] lg:overflow-hidden">
          <div className="space-y-7 px-5 py-6 lg:overflow-y-auto sm:px-7">
            {serverError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {serverError}
              </p>
            )}
            {warning && (
              <div
                role="status"
                className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
              >
                {warning}
                {serverError.includes("Try closing again") && (
                  <button
                    type="button"
                    className="ml-2 underline"
                    disabled={busy}
                    onClick={onClose}
                  >
                    Leave without cleanup
                  </button>
                )}
              </div>
            )}
            <fieldset disabled={busy} className="min-w-0 space-y-7">
              <Basics {...editor} />
              <Question {...editor} />
              <Options {...editor} />
              <Rules {...editor} />
              <Schedule {...editor} />
            </fieldset>
            <details className="rounded-xl border border-stone-200 bg-[#f7f8f5] p-4 lg:hidden">
              <summary className="cursor-pointer text-sm font-semibold">
                Preview ballot
              </summary>
              <div className="mt-4">
                <Preview form={form} />
              </div>
            </details>
          </div>
          <aside className="hidden overflow-y-auto border-l border-stone-200 bg-[#f3f5f0] p-6 lg:block">
            <h3 className="mb-4 text-sm font-semibold text-stone-600">
              Ballot preview
            </h3>
            <Preview form={form} />
          </aside>
        </div>
        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-stone-200 bg-white px-5 py-3 sm:px-7">
          <button
            type="button"
            className={secondary}
            disabled={busy}
            onClick={() => void requestClose()}
          >
            Cancel
          </button>
          <OffsetButton
            disabled={busy || (Boolean(poll) && !changed)}
            onClick={() => void submit()}
          >
            {action === "save"
              ? "Saving…"
              : poll
                ? "Save changes"
                : "Publish poll"}
          </OffsetButton>
          {busy && action !== "save" && (
            <span role="status" className="text-xs text-stone-600">
              {action === "upload" ? "Uploading…" : "Cleaning up…"}
            </span>
          )}
        </footer>
      </form>
    </dialog>
  );
}

export default PollModal;
