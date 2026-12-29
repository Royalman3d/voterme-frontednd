function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[15px] font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h3>
        {hint && <span className="text-[11px] text-soft">{hint}</span>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export default Section;
