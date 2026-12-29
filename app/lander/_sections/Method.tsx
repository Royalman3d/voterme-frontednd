import { EASE } from "@/styles/motion";
import {
  ChartBarIcon,
  FingerprintSimpleIcon,
  KeyholeIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react/dist/ssr";
import * as motion from "motion/react-client";

const FEATURES: {
  n: string;
  title: string;
  body: string;
  icon: typeof ShieldCheckIcon;
  hero?: boolean;
}[] = [
  {
    n: "01",
    title: "Choose who can vote",
    body: "Share a public poll with a link, or limit a private ballot to people on your voter roll.",
    icon: ShieldCheckIcon,
    hero: true,
  },
  {
    n: "02",
    title: "One code. One vote.",
    body: "For a private poll, share each identifier and code directly with its voter. Each invitation can record one vote.",
    icon: KeyholeIcon,
  },
  {
    n: "03",
    title: "Check participation",
    body: "Open the voter roll to see which invitations have been used and when each vote was recorded.",
    icon: FingerprintSimpleIcon,
  },
  {
    n: "04",
    title: "Compare results",
    body: "Open your dashboard to compare vote totals and see what share each option received.",
    icon: ChartBarIcon,
  },
];

export function Method() {
  const hero = FEATURES[0];
  const small = FEATURES.slice(1);
  const HeroIcon = hero.icon;

  return (
    <section
      id="method"
      className="relative scroll-mt-20 overflow-hidden bg-[#f5f1ea]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #1a4d2e 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="grid gap-8 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7 lg:pl-4">
            <p className="text-[11px] font-semibold normal-case tracking-normal text-emerald-700">
              How it works
            </p>

            <h2 className="mt-6 max-w-2xl text-balance font-display text-[clamp(2.5rem,4.5vw,4rem)] font-semibold leading-[0.98] tracking-tighter text-stone-950">
              A few things
              <br />
              we don&apos;t leave to chance.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-sm leading-[1.7] text-stone-600">
              From the moment a ballot goes live to the final count, here&apos;s
              what happens behind the scenes.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mt-20 grid gap-8 border-t border-stone-300 pt-12 lg:grid-cols-12"
        >
          <div className="relative lg:col-span-8 lg:col-start-2">
            <span
              className="pointer-events-none absolute -left-8 -top-20 select-none font-display text-[14rem] font-semibold leading-none tracking-[-0.08em] text-stone-900/4"
              aria-hidden="true"
            >
              {hero.n}
            </span>

            <div className="relative flex items-baseline gap-3">
              <span className="font-mono text-[11px] tabular-nums text-stone-500">
                {hero.n}
              </span>
              <HeroIcon
                weight="regular"
                className="h-5 w-5 text-emerald-700"
              />
            </div>
            <h3 className="relative mt-6 font-display text-[clamp(2rem,3.5vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-stone-950">
              {hero.title}
            </h3>
            <p className="relative mt-5 max-w-2xl text-[15px] leading-[1.7] text-stone-600">
              {hero.body}
            </p>
          </div>
        </motion.div>

        <div className="mt-16 grid gap-x-8 gap-y-12 border-t border-stone-300 pt-12 lg:grid-cols-12">
          {small.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.08,
                  ease: EASE,
                }}
                className="relative lg:col-span-4"
              >
                <span
                  className="pointer-events-none absolute -left-4 -top-10 select-none font-display text-[7rem] font-semibold leading-none tracking-[-0.06em] text-stone-900/4"
                  aria-hidden="true"
                >
                  {feature.n}
                </span>

                <div className="relative flex items-baseline gap-3 border-b border-stone-200 pb-4">
                  <span className="font-mono text-[11px] tabular-nums text-stone-400">
                    {feature.n}
                  </span>
                  <Icon
                    weight="regular"
                    className="h-4 w-4 text-emerald-700"
                  />
                </div>
                <h3 className="relative mt-5 font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-stone-950">
                  {feature.title}
                </h3>
                <p className="relative mt-3 text-[14px] leading-[1.7] text-stone-600">
                  {feature.body}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
