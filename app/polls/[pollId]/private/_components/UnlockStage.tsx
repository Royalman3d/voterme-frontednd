"use client";

import { privateRequestError } from "@/services/poll/error";
import { unlockPrivateBallot } from "@/services/poll/privateBallot";
import type { PrivateBallot, PrivatePollPasskeys } from "@/services/poll/types";
import {
  EyeIcon,
  EyeSlashIcon,
  KeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useRef, useState, type FormEvent } from "react";

export type UnlockedBallot = {
  poll: PrivateBallot;
  credentials: PrivatePollPasskeys;
  unlockedAt: number;
};

export default function UnlockStage({
  pollId,
  initialIdentifier,
  onUnlocked,
}: {
  pollId: number;
  initialIdentifier: string;
  onUnlocked: (session: UnlockedBallot) => void;
}) {
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [isPending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const submitting = useRef(false);

  const canSubmit = Boolean(identifier.trim() && code.trim() && !isPending);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const credentials = {
      identifier: identifier.trim(),
      code,
    };

    if (submitting.current || !credentials.identifier || !credentials.code)
      return;

    submitting.current = true;
    setPending(true);
    setErrorMessage(null);

    try {
      const poll = await unlockPrivateBallot(pollId, credentials);

      onUnlocked({
        poll,
        credentials,
        unlockedAt: Date.now(),
      });
    } catch (error) {
      setErrorMessage(privateRequestError(error, "unlock"));
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md flex-1 px-6 py-12 lg:py-16">
      <div className="flex items-center justify-center flex-col text-center">
        <div className="grid h-11 w-11 place-items-center rounded-full bg-forest/10 text-forest">
          <KeyIcon className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-[clamp(1.75rem,4vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-stone-950">
          Enter your passkey to vote
        </h1>
      </div>

      <p className="mt-3 text-center leading-relaxed text-stone-600">
        This is a private poll. Use the identifier and code you were given. Each
        passkey can cast one vote.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-xl border border-stone-300 bg-white p-6 shadow-xs"
        noValidate
      >
        <div>
          <label
            htmlFor="passkey-identifier"
            className="text-sm font-semibold text-stone-900"
          >
            Identifier
          </label>
          <input
            id="passkey-identifier"
            required
            type="text"
            value={identifier}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus={!initialIdentifier}
            disabled={isPending}
            onChange={(e) => {
              setErrorMessage(null);
              setIdentifier(e.target.value);
            }}
            className="mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-sm text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30 disabled:opacity-60"
            placeholder="USR-2026-015"
          />
        </div>

        <div className="mt-5">
          <label
            htmlFor="passkey-code"
            className="text-sm font-semibold text-stone-900"
          >
            Code
          </label>
          <div className="relative mt-1.5">
            <input
              id="passkey-code"
              required
              type={showCode ? "text" : "password"}
              value={code}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus={Boolean(initialIdentifier)}
              disabled={isPending}
              onChange={(e) => {
                setErrorMessage(null);
                setCode(e.target.value);
              }}
              aria-invalid={!!errorMessage}
              aria-describedby={errorMessage ? "passkey-error" : undefined}
              className="block w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-3.5 pr-11 font-mono text-sm text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowCode((s) => !s)}
              aria-label={showCode ? "Hide code" : "Show code"}
              aria-pressed={showCode}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-stone-500 transition-colors hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30"
            >
              {showCode ? (
                <EyeSlashIcon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <EyeIcon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {errorMessage && !isPending && (
          <div
            id="passkey-error"
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-900"
          >
            <WarningCircleIcon
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          aria-busy={isPending}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none" />
              Checking passkey…
            </>
          ) : (
            "Open ballot"
          )}
        </button>
      </form>
    </div>
  );
}
