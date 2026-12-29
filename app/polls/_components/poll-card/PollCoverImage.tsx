"use client";

import { FALLBACK_IMAGE } from "@/styles/media";
import Image from "next/image";
import { useState } from "react";

export function PollCoverImage({
  url,
  first,
}: {
  url?: string | null;
  first: boolean;
}) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const primary = url || FALLBACK_IMAGE;
  const src = !failedSources.includes(primary)
    ? primary
    : !failedSources.includes(FALLBACK_IMAGE)
      ? FALLBACK_IMAGE
      : null;

  if (!src) return null;

  return (
    <Image
      src={src}
      alt=""
      aria-hidden="true"
      fill
      sizes="(min-width: 1280px) 540px, (min-width: 1024px) 45vw, calc(100vw - 48px)"
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : "auto"}
      onError={() =>
        setFailedSources((previous) =>
          previous.includes(src) ? previous : [...previous, src],
        )
      }
      className="absolute inset-0 -z-10 object-cover object-center"
    />
  );
}
