import { LivePollCard } from "./components/LivePollCard";

export function LiveDemo() {
  return (
    <section
      id="demo"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#f5f1ea]"
    >
      {/* Background atmosphere */}
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(ellipse 50% 60% at 70% 45%, #c8e0d0 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-10 lg:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Introduction */}
          <div className="lg:col-span-4 lg:pl-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-normal text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Experience Voterme
            </p>

            <h2 className="mt-6 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-stone-950">
              Your voice.
              <br />
              Your choice.
              <br />
              Your vote.
            </h2>

            <p className="mt-6 max-w-sm text-[15px] leading-[1.8] text-stone-600">
              Try a real ballot. Selecting an option submits your vote.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <LivePollCard />
          </div>
        </div>
      </div>
    </section>
  );
}
