import type { ReactNode } from "react";
export function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="text-[11px] font-semibold text-stone-500">{label}</dt>
      <dd className="mt-1 text-sm font-semibold leading-relaxed text-stone-900">
        {children}
      </dd>
    </div>
  );
}
