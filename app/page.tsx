"use client";

import { useMe } from "@/services/auth/hooks";
import { SpinnerGapIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function App() {
  const router = useRouter();
  const { data: user, isLoading } = useMe();
  const id = user?.id;

  useEffect(() => {
    if (isLoading) return;
    router.replace(id ? "/dashboard" : "/lander");
  }, [router, isLoading, id]);

  return (
    <main className="relative flex h-dvh items-center justify-center overflow-hidden bg-forestTint px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 size-105 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-900/[0.035] blur-3xl" />
      </div>

      <div className="relative flex flex-col items-center">
        {/* Wordmark */}
        <div className="flex items-center leading-none uppercase font-display">
          <span className="text-[clamp(5rem,17vw,13rem)] font-semibold font-display tracking-[-0.09em] text-forest">
            voter
          </span>

          <span className="relative ml-2 text-[clamp(3.5rem,11vw,8rem)] font-light tracking-[-0.08em] text-stone-900">
            me
            <span className="absolute -right-5 top-1 size-2.5 rounded-full bg-forest" />
          </span>
        </div>

        {/* Loading indicator */}
        <div role="status" className="mt-12 flex items-center gap-3">
          <SpinnerGapIcon
            aria-hidden="true"
            size={24}
            className="motion-safe:animate-spin text-forest"
          />
          <span className="sr-only">Loading Voterme...</span>
        </div>
      </div>

      {/* Footer signature */}
      <p className="absolute bottom-8 text-[9px] font-semibold tracking-normal text-stone-400">
        Make every voice count
      </p>
    </main>
  );
}
