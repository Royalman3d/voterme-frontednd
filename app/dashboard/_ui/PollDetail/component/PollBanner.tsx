"use client";

import type { Poll } from "@/api/poll/types";
import { formatCloses } from "@/lib/helpers/service";
import Image from "next/image";
import { useState } from "react";

function PollBanner({ poll }: { poll: Poll }) {
  return <Banner key={poll.thumb_url} poll={poll} />;
}

function Banner({ poll }: { poll: Poll }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const src = poll.thumb_url;

  return (
    <div className="relative isolate h-48 overflow-hidden rounded-xl border border-line bg-forest-deep shadow-card md:h-60 lg:h-68">
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="(min-width: 1152px) 1152px, 100vw"
          quality={75}
          loading="eager"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`object-cover transition-opacity duration-500 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#2c6b45]/60 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-[#d9ebdc]/10 blur-3xl"
          />
        </>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-black/70 via-black/30 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {poll.category}
        </span>

        <span className="text-[12px] font-semibold text-white/80">
          {formatCloses(poll.closes_at)}
        </span>
      </div>
    </div>
  );
}

export default PollBanner;
