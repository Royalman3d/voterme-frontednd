import { FingerprintSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

export function Wordmark({ invert = false }: { invert?: boolean }) {
  return (
    <Link
      href="/lander"
      aria-label="Voterme — home"
      className={`group inline-flex items-center gap-2.5 transition-colors ${
        invert ? "text-white" : "text-stone-950"
      }`}
    >
      <FingerprintSimpleIcon
        weight="bold"
        className={`h-5 w-5 transition-colors group-hover:text-emerald-600 ${
          invert ? "text-white/90" : "text-stone-950"
        }`}
      />
      <span className="font-display text-[15px] tracking-[-0.02em] uppercase">
        <span className="font-semibold">voter</span>
        <span className="font-light">me</span>
      </span>
    </Link>
  );
}
