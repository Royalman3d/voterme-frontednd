import { HERO_IMAGE_URL } from "@/styles/media";
import { ArrowDownIcon, ArrowRightIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";

const HERO_BG =
  "radial-gradient(ellipse 120% 90% at 15% -5%, #1d462e 0%, #0e2217 48%, #060d08 100%)";

const PRINCIPLES = [
  { n: "01", label: "Public or private polls" },
  { n: "02", label: "Individual invitations" },
  { n: "03", label: "Scheduled voting" },
];

export function Hero() {
  return (
    <section className="relative isolate flex min-h-svh items-end overflow-hidden bg-[#060d08] pb-16 pt-32 text-white md:pb-24 md:pt-40">
      {/* Background layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {/* Base gradient */}
        <div
          className="absolute inset-0"
          style={{ backgroundImage: HERO_BG }}
        />

        <Image
          src={HERO_IMAGE_URL}
          alt=""
          fill
          sizes="100vw"
          quality={75}
          loading="eager"
          fetchPriority="high"
          className="object-cover object-center opacity-60"
        />
        {/* Architectural grid */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              linear-gradient(
                to right,
                rgba(255,255,255,0.4) 1px,
                transparent 1px
              ),
              linear-gradient(
                to bottom,
                rgba(255,255,255,0.4) 1px,
                transparent 1px
              )
            `,
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 40%, #000 30%, transparent 100%)",
          }}
        />

        {/* Ambient glow — no expensive blur filter */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 45% 45% at 35% 0%, rgba(16,185,129,0.13), transparent 100%)",
          }}
        />

        {/* Directional scrim */}
        <div className="absolute inset-0 bg-linear-to-r from-[#060d08]/85 via-[#060d08]/45 to-transparent" />

        {/* Bottom vignette */}
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#09160e]/30 to-[#060d08]" />
      </div>

      {/* Main content */}
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-10">
          {/* Headline and actions */}
          <div className="lg:col-span-8 lg:pl-4">
            <h1 className="mt-7 text-balance font-display text-[clamp(2.55rem,6.9vw,5.9rem)] font-semibold leading-[0.88] tracking-[-0.06em]">
              <span className="block">Ask a question.</span>

              <span className="mt-2 block">
                Count every{" "}
                <span className="relative inline-block">
                  <span className="bg-linear-to-r from-emerald-400 via-emerald-200 to-emerald-400 bg-clip-text text-transparent">
                    vote.
                  </span>

                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-0.75 rounded-full bg-emerald-400"
                  />
                </span>
              </span>
            </h1>

            <div className="mt-10 max-w-xl">
              <p className="text-base leading-[1.7] text-white/75 md:text-[17px]">
                Open a poll to everyone or send private invitations. Follow the
                results as votes come in.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/dashboard/polls/new"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-emerald-300 px-6 py-3.5 text-sm font-semibold text-[#07150d] shadow-sm shadow-emerald-950/50 transition-colors hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                >
                  Create a ballot
                  <ArrowRightIcon
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
                  />
                </Link>

                <a
                  href="#demo"
                  className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/3 px-6 py-3.5 text-sm font-semibold text-white/90 backdrop-blur-xs transition-colors hover:border-white/40 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  See it work
                  <ArrowDownIcon
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-200 motion-safe:group-hover:translate-y-0.5"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Method card */}
          <div className="lg:col-span-4 lg:pb-2">
            <div className="rounded-xl border border-white/10 bg-white/3 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <p className="text-[11px] font-semibold tracking-normal text-emerald-300/80">
                  The method
                </p>

                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                />
              </div>

              <ul className="mt-5 space-y-4">
                {PRINCIPLES.map((p) => (
                  <li key={p.n} className="flex items-baseline gap-4">
                    <span className="font-mono text-xs tabular-nums text-emerald-400/70">
                      {p.n}
                    </span>

                    <span className="text-[15px] leading-[1.45] text-white/90">
                      {p.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-emerald-500/50 to-transparent"
      />
    </section>
  );
}
