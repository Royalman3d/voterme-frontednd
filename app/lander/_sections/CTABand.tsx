import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import * as motion from "motion/react-client";
import Link from "next/link";

import { EASE } from "@/styles/motion";
import { CTAGlow } from "./components/CTAGlow";

export function CTA() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0c1c12] py-32 text-white md:py-44">
      <CTAGlow />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0.8, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="grid gap-12 motion-reduce:transform-none! motion-reduce:opacity-100! lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-8 lg:pl-4">
            <p className="text-[11px] font-semibold normal-case tracking-normal text-emerald-300">
              The next step
            </p>

            <h2 className="mt-6 max-w-3xl text-balance font-display text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
              Draft a ballot.
              <br />
              <span className="text-white/40">Take about a minute.</span>
            </h2>

            <p className="mt-8 max-w-md text-sm leading-[1.7] text-white/70">
              Sign in to choose your options, set voting dates and invite
              participants.
            </p>
          </div>

          <div className="lg:col-span-4 lg:justify-self-end">
            <Link
              href="/dashboard/polls/new"
              className="group relative inline-flex"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-full bg-emerald-600"
              />

              <span className="relative inline-flex items-center gap-2.5 rounded-full bg-emerald-300 px-7 py-4 text-sm font-semibold text-[#0c1c12] transition-colors group-hover:bg-emerald-200">
                Create a ballot
                <ArrowRightIcon
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
