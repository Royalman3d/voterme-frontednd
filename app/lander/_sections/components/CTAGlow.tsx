"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";

export function CTAGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const glowOpacity = useTransform(
    scrollYProgress,
    [0, 0.6, 1],
    [0, 0.5, 0.15],
  );

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      style={{
        opacity: reducedMotion ? 0.3 : glowOpacity,
        background:
          "radial-gradient(ellipse 70% 60% at 30% 100%, #2f6b47 0%, transparent 65%)",
      }}
    />
  );
}
