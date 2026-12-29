import { ArrowUpRightIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";

import { Wordmark } from "@/components/ui/Wordmark";
import { EASE } from "@/styles/motion";

import { HEADER_LINKS, MOBILE_MENU_ID } from "./navigation";

type HeaderBarProps = {
  scrolled: boolean;
  menuOpen: boolean;
  prefersReduced: boolean;
  onToggleMenu: () => void;
};

function DesktopNavigation({ scrolled }: { scrolled: boolean }) {
  const linkClass = `transition-colors ${
    scrolled
      ? "text-stone-600 hover:text-stone-950"
      : "text-white/70 hover:text-white"
  }`;

  return (
    <nav
      aria-label="Main navigation"
      className="hidden items-center gap-8 text-sm md:flex"
    >
      {HEADER_LINKS.map((item) =>
        item.anchor ? (
          <a key={item.href} href={item.href} className={linkClass}>
            {item.label}
          </a>
        ) : (
          <Link key={item.href} href={item.href} className={linkClass}>
            {item.label}
          </Link>
        ),
      )}
    </nav>
  );
}

function DesktopSignIn({ scrolled }: { scrolled: boolean }) {
  return (
    <Link
      href="/auth/sign-in"
      className={`group hidden items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors md:inline-flex ${
        scrolled
          ? "bg-stone-950 text-stone-50 hover:bg-emerald-800"
          : "bg-white/10 text-white hover:bg-white/20"
      }`}
    >
      Sign in
      <ArrowUpRightIcon
        size={16}
        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function MobileMenuToggle({
  scrolled,
  menuOpen,
  prefersReduced,
  onToggleMenu,
}: HeaderBarProps) {
  return (
    <button
      type="button"
      onClick={onToggleMenu}
      aria-label={menuOpen ? "Close menu" : "Open menu"}
      aria-expanded={menuOpen}
      aria-haspopup="dialog"
      aria-controls={MOBILE_MENU_ID}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors md:hidden ${
        scrolled
          ? "text-stone-950 hover:bg-stone-200"
          : "text-white hover:bg-white/10"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={menuOpen ? "close" : "open"}
          initial={
            prefersReduced ? false : { opacity: 0, rotate: -45, scale: 0.8 }
          }
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, rotate: 45, scale: 0.8 }
          }
          transition={{
            duration: prefersReduced ? 0 : 0.18,
          }}
        >
          {menuOpen ? (
            <XIcon size={21} weight="bold" />
          ) : (
            <ListIcon size={21} weight="bold" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function HeaderBar({
  scrolled,
  menuOpen,
  prefersReduced,
  onToggleMenu,
}: HeaderBarProps) {
  return (
    <motion.header
      initial={false}
      animate={{
        backgroundColor: scrolled
          ? "rgba(245, 241, 234, 0.94)"
          : "rgba(12, 28, 18, 0)",
        borderBottomColor: scrolled
          ? "rgb(214, 211, 209)"
          : "rgba(255,255,255,0)",
      }}
      transition={{
        duration: prefersReduced ? 0 : 0.3,
        ease: EASE,
      }}
      className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md"
    >
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-10">
        <Wordmark invert={!scrolled} />
        <DesktopNavigation scrolled={scrolled} />
        <DesktopSignIn scrolled={scrolled} />
        <MobileMenuToggle
          scrolled={scrolled}
          menuOpen={menuOpen}
          prefersReduced={prefersReduced}
          onToggleMenu={onToggleMenu}
        />
      </div>
    </motion.header>
  );
}
