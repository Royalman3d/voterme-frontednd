"use client";

import type { InputHTMLAttributes } from "react";

type Props = {
  id: string;
  label: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function FormField({ id, label, error, ...inputProps }: Props) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-stone-700"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-2 block w-full border bg-[#fbf8f1] px-3 py-2.5 text-sm text-stone-950 outline-none transition-colors ${
          error ? "border-red-700" : "border-stone-300"
        }`}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
