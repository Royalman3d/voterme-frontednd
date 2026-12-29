import { ArrowUpRightIcon, XIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import { Wordmark } from "@/components/ui/Wordmark";
import { EASE } from "@/styles/motion";

import { useMyProfile } from "@/services/user/hooks";
import { HEADER_LINKS } from "./navigation";

type MobileMenuContentProps = {
  onClose: () => void;
  prefersReduced: boolean;
};

function MobileMenuTopBar({
  onClose,
}: Pick<MobileMenuContentProps, "onClose">) {
  return (
    <div className="flex h-18 flex-none items-center justify-between px-6">
      <Wordmark invert />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close menu"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20"
      >
        <XIcon weight="bold" size={21} />
      </button>
    </div>
  );
}

const MOBILE_LINK_CLASS =
  "group flex items-center justify-between rounded-xl px-4 py-5 font-display text-[clamp(1.5rem,6vw,2rem)] font-semibold tracking-[-0.03em] text-white/90 transition-colors hover:bg-white/5 hover:text-white";

function MobileMenuLinks({ onClose, prefersReduced }: MobileMenuContentProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6">
      <nav
        aria-label="Mobile navigation links"
        className="mt-8 flex w-full max-w-sm flex-col gap-1"
      >
        {HEADER_LINKS.map((item, i) => {
          const content = (
            <>
              {item.label}
              <ArrowUpRightIcon
                size={20}
                className="text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/90"
              />
            </>
          );

          return (
            <motion.div
              key={item.href}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0 : 0.35,
                delay: prefersReduced ? 0 : 0.08 + i * 0.06,
                ease: EASE,
              }}
            >
              {item.anchor ? (
                <a
                  href={item.href}
                  onClick={onClose}
                  className={MOBILE_LINK_CLASS}
                >
                  {content}
                </a>
              ) : (
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={MOBILE_LINK_CLASS}
                >
                  {content}
                </Link>
              )}
            </motion.div>
          );
        })}
      </nav>
    </div>
  );
}

function MobileMenuActions({
  onClose,
  prefersReduced,
}: MobileMenuContentProps) {
  const { data: user, isLoading } = useMyProfile();
  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReduced ? 0 : 0.35,
        delay: prefersReduced ? 0 : 0.3,
        ease: EASE,
      }}
      className="flex-none px-6 pb-10 pt-4"
    >
      {!isLoading && !user?.id && (
        <div className="mx-auto max-w-sm space-y-3">
          <Link
            href="/auth/sign-in"
            onClick={onClose}
            className="flex w-full items-center justify-center rounded-full border border-white/20 px-5 py-3.5 text-sm font-semibold text-white/90 transition-colors hover:border-white/40 hover:bg-white/5"
          >
            Sign in
          </Link>
        </div>
      )}
    </motion.div>
  );
}

export function MobileMenuContent(props: MobileMenuContentProps) {
  return (
    <div className="relative z-10 flex h-full flex-col">
      <MobileMenuTopBar onClose={props.onClose} />
      <MobileMenuLinks {...props} />
      <MobileMenuActions {...props} />
    </div>
  );
}
