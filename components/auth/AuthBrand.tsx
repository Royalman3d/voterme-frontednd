import { Wordmark } from "@/components/ui/Wordmark";
export function AuthBrand() {
  return (
    <aside className="relative isolate hidden flex-col justify-between overflow-hidden bg-[#0c1c12] px-12 py-12 lg:flex xl:px-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 15% 100%, #24553a 0%, transparent 75%)",
        }}
      />

      <div className="border-b border-white/15 pb-6">
        <Wordmark invert />
      </div>

      <div className="max-w-lg pb-3">
        <p className="font-display text-[clamp(2rem,4vw,4rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-[#f5f1ea]">
          Give everyone a say.
        </p>
        <p className="mt-7 max-w-sm text-sm leading-7 text-white/60">
          Create public polls or invite a group to a private ballot.
        </p>
      </div>
    </aside>
  );
}
