import { EASE } from "@/styles/motion";
import * as motion from "motion/react-client";

export function Manifesto() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0c1c12] py-32 text-white md:py-44">
      {/* Static ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-35"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, #1f5d3a 0%, transparent 70%)",
        }}
      />

      {/* Dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #ffffff 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0.7, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE }}
            className="motion-reduce:transform-none! motion-reduce:opacity-100! lg:col-span-11 lg:col-start-2"
          >
            <p className="font-display text-[clamp(2.5rem,7.5vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.06em]">
              A vote is a record.
              <br />
              <span className="text-white/35">
                Not a feature. Not a metric. Not an engagement loop.
              </span>
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0.7, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.7,
              delay: 0.15,
              ease: EASE,
            }}
            className="motion-reduce:transform-none! motion-reduce:opacity-100! lg:col-span-3 lg:col-start-10"
          >
            <div className="border-t border-white/15 pt-5">
              <p className="text-[13px] leading-[1.7] text-white/60">
                Voterme is built for the moment after the result is announced —
                when someone asks, quietly or publicly,{" "}
                <em className="not-italic text-emerald-300">how do we know?</em>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
