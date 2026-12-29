import { AnimatePresence, motion } from "motion/react";
import type { RefObject } from "react";

import { MobileMenuContent } from "./MobileMenuContent";
import { MOBILE_MENU_ID } from "./navigation";

type MobileMenuProps = {
  open: boolean;
  menuRef: RefObject<HTMLDivElement | null>;
  prefersReduced: boolean;
  onClose: () => void;
};

function MobileMenuBackground() {
  return (
    <>
      {/* Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 140% 100% at 50% 0%, #1a3d28 0%, #0f2318 45%, #060d08 100%)",
        }}
      />

      {/* Blur */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      />

      {/* Grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </>
  );
}

export function MobileMenu({
  open,
  menuRef,
  prefersReduced,
  onClose,
}: MobileMenuProps) {
  // Keep the full-screen overlay independent of the header stacking context.
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={menuRef}
          id={MOBILE_MENU_ID}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReduced ? 0 : 0.22,
          }}
          className="fixed inset-0 z-60 md:hidden"
        >
          <MobileMenuBackground />
          <MobileMenuContent
            onClose={onClose}
            prefersReduced={prefersReduced}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
