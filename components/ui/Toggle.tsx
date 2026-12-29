function Toggle({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5">
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-ink">
          {label}
        </span>
        <span className="mt-0.5 block text-[11px] text-muted">
          {description}
        </span>
      </span>
      <span className="relative shrink-0">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
          disabled={disabled}
        />
        <span className="block bg-stone-300 peer-disabled:opacity-60 h-6 w-10.5 rounded-full transition peer-checked:bg-forest peer-focus-visible:ring-4 peer-focus-visible:ring-forest/30" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-xs transition peer-checked:translate-x-4.5" />
      </span>
    </label>
  );
}

export default Toggle;
