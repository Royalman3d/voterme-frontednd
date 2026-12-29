"use client";

import { useState } from "react";
import { ShareNetworkIcon, CheckIcon } from "@phosphor-icons/react";

export function SharePollButton({
    pollId,
    title,
}: {
    pollId: number;
    title: string;
}) {
    const [copied, setCopied] = useState(false);

    async function share() {
        const url = new URL("/polls", window.location.origin);

        url.searchParams.set("src", "shared");
        url.searchParams.set("id", String(pollId));

        if (navigator.share) {
            try {
                await navigator.share({
                    title,
                    url: url.href,
                });
                return;
            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }
            }
        }

        try {
            await navigator.clipboard.writeText(url.href);
            setCopied(true);
        } catch {
            window.prompt("Copy poll link", url.href);
        }
    }

    return (
        <button
            type="button"
            onClick={share}
            aria-label={copied ? "Poll link copied" : "Share poll"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-stone-600 transition-colors hover:bg-forestTint hover:text-forest"
        >
            {copied ? (
                <CheckIcon size={14} />
            ) : (
                <ShareNetworkIcon size={14} />
            )}
            <span aria-live="polite">
                {copied ? "Copied" : "Copy Link"}
            </span>
        </button>
    );
}