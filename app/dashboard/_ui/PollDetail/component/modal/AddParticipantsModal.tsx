"use client";

import { useRegisterVoter } from "@/api/votes/hooks";
import { VoterRoll } from "@/api/votes/types";
import { getErrorMessage } from "@/lib/helpers/error";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileIcon,
  PencilSimpleLineIcon,
  PlusIcon,
  SpinnerGapIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";

type Mode = "manual" | "upload";
type Row = { id: number; identifier: string; code: string };

type Props = {
  open: boolean;
  onClose: () => void;
  pollId: string | number;
  /** Called after the backend accepts the voters, e.g. to refetch the roll. */
  onRegistered?: (voters?: VoterRoll[]) => void;
};

let rowSeed = 0;
const newRow = (identifier = "", code = ""): Row => ({
  id: ++rowSeed,
  identifier,
  code,
});

const INPUT =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-[12px] text-ink outline-none transition placeholder:text-soft focus:border-forest";

import {
  cleanVoters,
  csvCell,
  downloadCsv,
  parseSpreadsheet,
} from "./invitations";
export default function AddParticipantsModal(props: Props) {
  return props.open ? <InvitationEditor key={props.pollId} {...props} /> : null;
}
function InvitationEditor({ open, onClose, pollId, onRegistered }: Props) {
  const { mutateAsync, isPending, error } = useRegisterVoter(Number(pollId));

  const [mode, setMode] = useState<Mode>("manual");
  const [rows, setRows] = useState<Row[]>(() => [newRow()]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileRows, setFileRows] = useState<
    { identifier: string; code: string }[]
  >([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [results, setResults] = useState<VoterRoll[] | null>(null);
  const [generatedCodes, setGeneratedCodes] = useState<Record<
    string,
    string
  > | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  const [copyError, setCopyError] = useState("");
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  const manual = useMemo(() => cleanVoters(rows), [rows]);
  const uploaded = useMemo(() => cleanVoters(fileRows), [fileRows]);
  const pending = mode === "manual" ? manual : uploaded;

  if (!open) return null;

  const updateRow = (id: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const removeRow = (id: number) =>
    setRows((rs) =>
      rs.length === 1 ? [newRow()] : rs.filter((r) => r.id !== id),
    );

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setFileError(null);
    setFileRows([]);
    setFileName(file.name);
    if (!/\.(csv|xlsx|xls)$/i.test(file.name)) {
      setFileError("Upload a .csv, .xlsx or .xls file.");
      return;
    }
    try {
      setFileRows(await parseSpreadsheet(file));
    } catch (e) {
      setFileError(
        e instanceof Error ? e.message : "Could not read this file.",
      );
    }
  };

  const handleSubmit = async () => {
    if (pending.voters.length === 0) return;
    try {
      const res = await mutateAsync(pending.voters);
      setResults(res.voters);
      const supplied = new Map(
        pending.voters.map((v) => [v.identifier.toLowerCase(), v.code]),
      );
      setGeneratedCodes(
        Object.fromEntries(
          res.voters.map((v) => [
            v.identifier,
            res.generated_codes?.[v.identifier] ??
              supplied.get(v.identifier.toLowerCase()) ??
              "",
          ]),
        ),
      );
      onRegistered?.(res.voters);
    } catch {
      /* surfaced through `error` */
    }
  };

  const copyAll = async () => {
    if (!results) return;
    try {
      await navigator.clipboard.writeText(
        results
          .map((r) =>
            [r.identifier, generatedCodes?.[r.identifier] ?? ""].join("\t"),
          )
          .join("\n"),
      );
      setCopyError("");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError("Copy failed. Download the CSV instead.");
    }
  };
  const downloadCodes = () =>
    downloadCsv("voter-codes.csv", [
      "identifier,code",
      ...(results ?? []).map(
        (r) =>
          `${csvCell(r.identifier)},${csvCell(generatedCodes?.[r.identifier] ?? "")}`,
      ),
    ]);

  const downloadTemplate = () =>
    downloadCsv("voter-template.csv", [
      "identifier,code",
      "voter@example.com,",
      "VOTER-002,AB12CD",
    ]);

  const canSubmit =
    pending.voters.length > 0 &&
    !isPending &&
    !(mode === "upload" && fileError);

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!isPending) onClose();
      }}
      aria-labelledby="add-participants-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl bg-white p-0 text-ink backdrop:bg-ink/50"
    >
      <div className="flex max-h-[90dvh] flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h2
              id="add-participants-title"
              className="font-display text-[1.15rem] font-semibold tracking-[-0.03em] text-ink"
            >
              {results ? "Voter codes ready" : "Add participants"}
            </h2>
            <p className="mt-1 text-[12px] text-muted">
              {results
                ? `${results.length} ${results.length === 1 ? "voter" : "voters"} added. Share each code with its voter.`
                : "Leave a code blank and we’ll generate one for that voter."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-ink disabled:opacity-40"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        {results ? (
          <>
            {copyError && (
              <p role="alert" className="px-6 text-red-800">
                {copyError}
              </p>
            )}
            <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
              {results.map((r) => (
                <li
                  key={r.identifier}
                  className="flex items-center justify-between gap-4 px-6 py-3"
                >
                  <span className="truncate font-mono text-[12px] text-ink">
                    {r.identifier}
                  </span>
                  <span className="rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-[12px] font-semibold tracking-wider text-[#386447]">
                    {generatedCodes?.[r.identifier] || "auto"}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyAll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-muted transition hover:border-forest hover:text-forest"
                >
                  {copied ? (
                    <CheckIcon className="h-3.5 w-3.5 text-[#386447]" />
                  ) : (
                    <CopyIcon className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy IDs and codes"}
                </button>
                <button
                  type="button"
                  onClick={downloadCodes}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-muted transition hover:border-forest hover:text-forest"
                >
                  <DownloadIcon weight="fill" className="h-3.5 w-3.5" />
                  Download CSV
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-forest px-4 py-2 text-[12px] font-semibold text-white shadow-xs transition hover:opacity-95"
              >
                Done
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Mode switch */}
            <div className="border-b border-line px-6 py-3">
              <div className="inline-flex gap-1 rounded-xl border border-line bg-surface p-1">
                {(
                  [
                    ["manual", "Enter manually", PencilSimpleLineIcon],
                    ["upload", "Upload file", UploadIcon],
                  ] as const
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMode(key)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11px] font-semibold transition ${
                      mode === key
                        ? "bg-white text-ink shadow-xs"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              {mode === "manual" ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-[1fr_9rem_2rem] gap-2 text-[11px] text-soft">
                    <span>Identifier</span>
                    <span>Code (optional)</span>
                    <span />
                  </div>
                  {rows.map((r, i) => (
                    <div
                      key={r.id}
                      className="grid grid-cols-[1fr_9rem_2rem] items-center gap-2"
                    >
                      <input
                        value={r.identifier}
                        onChange={(e) =>
                          updateRow(r.id, { identifier: e.target.value })
                        }
                        placeholder="Email, phone or voter ID"
                        autoFocus={i === rows.length - 1 && i > 0}
                        className={INPUT}
                      />
                      <input
                        value={r.code}
                        onChange={(e) =>
                          updateRow(r.id, { code: e.target.value })
                        }
                        placeholder="Auto-generate"
                        className={`${INPUT} font-mono`}
                      />
                      <button
                        type="button"
                        onClick={() => removeRow(r.id)}
                        aria-label="Remove row"
                        className="grid h-8 w-8 place-items-center rounded-lg text-soft transition hover:bg-surface hover:text-red-700"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRows((rs) => [...rs, newRow()])}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg px-1 py-1.5 text-[12px] font-semibold text-[#326343] transition hover:text-forest"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Add another voter
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      handleFile(e.dataTransfer.files?.[0]);
                    }}
                    className={`rounded-xl border border-dashed px-6 py-8 text-center transition ${
                      dragging
                        ? "border-forest bg-forestTint"
                        : "border-line bg-surface/60"
                    }`}
                  >
                    <div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-forestTint text-[#386447]">
                      <FileIcon className="h-4 w-4" />
                    </div>
                    <p className="mt-3 text-[13px] font-semibold text-ink">
                      {fileName ?? "Drop a .csv or .xlsx file here"}
                    </p>
                    <p className="mx-auto mt-1 max-w-xs text-[12px] leading-relaxed text-muted">
                      First row must have an{" "}
                      <span className="font-mono">identifier</span> column. Add
                      a <span className="font-mono">code</span> column to set
                      your own codes.
                    </p>
                    <div className="mt-4 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInput.current?.click()}
                        className="rounded-xl border border-line bg-white px-4 py-2 text-[12px] font-semibold text-[#326343] transition hover:border-forest hover:text-forest"
                      >
                        {fileName ? "Choose a different file" : "Choose file"}
                      </button>
                      <button
                        type="button"
                        onClick={downloadTemplate}
                        className="rounded-xl px-3 py-2 text-[12px] font-semibold text-muted transition hover:text-ink"
                      >
                        Download template
                      </button>
                    </div>
                    <input
                      ref={fileInput}
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      className="hidden"
                      onChange={(e) => {
                        handleFile(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </div>

                  {fileError && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                      {fileError}
                    </p>
                  )}

                  {uploaded.voters.length > 0 && (
                    <div className="overflow-hidden rounded-xl border border-line">
                      <div className="grid grid-cols-[1fr_9rem] border-b border-line bg-surface px-3 py-2 text-[11px] text-soft">
                        <span>Identifier</span>
                        <span>Code</span>
                      </div>
                      <ul className="max-h-48 divide-y divide-line overflow-y-auto">
                        {uploaded.voters.slice(0, 50).map((v) => (
                          <li
                            key={v.identifier}
                            className="grid grid-cols-[1fr_9rem] gap-2 px-3 py-2 text-[12px]"
                          >
                            <span className="truncate font-mono text-ink">
                              {v.identifier}
                            </span>
                            <span
                              className={`font-mono ${v.code ? "text-ink" : "text-soft"}`}
                            >
                              {v.code ?? "auto"}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {uploaded.voters.length > 50 && (
                        <p className="border-t border-line bg-surface/60 px-3 py-2 text-[11px] text-muted">
                          Showing 50 of {uploaded.voters.length}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {pending.duplicates > 0 && (
                <p className="mt-3 text-[11px] text-muted">
                  {pending.duplicates} duplicate{" "}
                  {pending.duplicates === 1 ? "identifier" : "identifiers"}{" "}
                  skipped.
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
                >
                  {getErrorMessage(error)}
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
              <span className="text-[12px] text-muted">
                {pending.voters.length > 0
                  ? `${pending.voters.length} ${pending.voters.length === 1 ? "voter" : "voters"} ready`
                  : "No voters yet"}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPending}
                  className="rounded-xl px-4 py-2 text-[12px] font-semibold text-muted transition hover:text-ink disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 text-[12px] font-semibold text-white shadow-xs transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPending && (
                    <SpinnerGapIcon className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isPending ? "Adding…" : "Add participants"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
