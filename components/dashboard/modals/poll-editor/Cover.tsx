"use client";

import Field from "@/components/ui/Field";
import { ImageIcon, XIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import z from "zod";
export function Cover({
  id,
  url,
  busy,
  uploading,
  onFile,
  onRemove,
}: {
  id: string;
  url: string;
  busy: boolean;
  uploading: boolean;
  onFile: (file?: File) => void;
  onRemove: () => void;
}) {
  return (
    <Field id={id} label="Cover image" optional>
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-stone-300 bg-[#f7f8f5] p-3">
        <label
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!busy) onFile(e.dataTransfer.files[0]);
          }}
        >
          <input
            id={id}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={busy}
            className="sr-only"
            aria-label="Upload cover image"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              e.target.value = "";
              onFile(selected);
            }}
          />
          {url ? (
            <PreviewImage key={url} url={url} thumbnail />
          ) : (
            <ImageIcon size={32} className="shrink-0 text-emerald-800" />
          )}
          <span className="text-sm font-semibold">
            {uploading
              ? "Uploading…"
              : url
                ? "Replace cover"
                : "Choose or drop an image"}
            <span className="mt-1 block text-xs text-stone-600">
              PNG, JPEG or WebP
            </span>
          </span>
        </label>
        {url && (
          <button
            type="button"
            disabled={busy}
            aria-label="Remove cover"
            className="grid size-10 shrink-0 place-items-center rounded-lg text-stone-600 hover:bg-red-50 hover:text-red-800 disabled:opacity-50"
            onClick={onRemove}
          >
            <XIcon size={18} />
          </button>
        )}
      </div>
    </Field>
  );
}

export function PreviewImage({
  url,
  thumbnail = false,
}: {
  url: string;
  thumbnail?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const valid =
    z.url({ protocol: /^https?$/ }).safeParse(url).success ||
    (url.startsWith("/") && !url.startsWith("//"));
  return (
    <div
      className={`relative overflow-hidden bg-[#153c27] ${thumbnail ? "size-14 shrink-0 rounded-lg" : "h-36 w-full"}`}
    >
      {!failed && valid && (
        <Image
          src={url}
          alt=""
          fill
          sizes={thumbnail ? "56px" : "(min-width: 1024px) 400px, 90vw"}
          unoptimized
          onError={() => setFailed(true)}
          className="object-cover"
        />
      )}
    </div>
  );
}
