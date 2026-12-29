export default function Stat({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        accent
          ? "border-forest-deep bg-forest-deep text-white shadow-sm"
          : "border-line bg-card shadow-card"
      }`}
    >
      <p
        className={`text-[11px] font-semibold ${
          accent ? "text-[#c8dfce]" : "text-soft"
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-2 font-display text-[2rem] font-semibold leading-none tabular-nums tracking-[-0.04em] ${
          accent ? "text-white" : "text-ink"
        }`}
      >
        {value}
      </p>
      <p
        className={`mt-2 text-[11px] ${
          accent ? "text-white/60" : "text-muted"
        }`}
      >
        {hint}
      </p>
    </div>
  );
}
