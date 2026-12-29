"use client";
import type { Poll } from "@/api/poll/types";
import { useEffect, useState } from "react";
export function usePollClock(polls: readonly Poll[]) {
  const [now, setNow] = useState<number | null>(null);

  const next = Math.min(
    ...polls
      .flatMap((p) => [p.opens_at, p.closes_at])
      .map((v) => (v ? Date.parse(v) : NaN))
      .filter((t) => t > (now ?? 0)),
  );
  useEffect(() => {
    const current = Date.now();
    const tick = () => setNow(Date.now());
    const timer =
      now === null
        ? window.setTimeout(tick, 0)
        : Number.isFinite(next)
          ? window.setTimeout(
              tick,
              Math.min(2147483647, Math.max(0, next - current) + 5),
            )
          : undefined;
    window.addEventListener("focus", tick);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", tick);
    };
  }, [next, now]);
  return now;
}
