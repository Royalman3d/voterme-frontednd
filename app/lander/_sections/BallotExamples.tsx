const examples = [
  ["Campus", "Elect a class representative"],
  ["Work", "Choose the next team workshop"],
  ["Community", "Pick a date for the next meeting"],
] as const;

export function BallotExamples() {
  return (
    <section
      aria-label="Example ballots"
      className="border-b border-line bg-surface text-ink"
    >
      <div className="mx-auto max-w-7xl px-6 py-7 lg:px-10">
        <h2 className="text-sm font-semibold text-forest">Example ballots</h2>
        <ul className="mt-4 grid gap-5 sm:grid-cols-3">
          {examples.map(([setting, title]) => (
            <li key={setting} className="border-l-2 border-forest/25 pl-4">
              <span className="text-sm text-muted">{setting}</span>
              <p className="mt-1 font-display text-lg font-medium">{title}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
