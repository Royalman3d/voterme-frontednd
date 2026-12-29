import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const SCROLL_THRESHOLD = 24;
const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function getScrollSnapshot() {
  return window.scrollY > SCROLL_THRESHOLD;
}

function getServerScrollSnapshot() {
  return false;
}

/**
 * Only a threshold change updates React, and the server snapshot is deterministic
 * during hydration. Header colour transitions are still handled by Motion.
 */
function useHeaderScroll() {
  return useSyncExternalStore(
    subscribeToScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );
}

export function useHeader() {
  const pathname = usePathname();
  const scrolled = useHeaderScroll();
  const prefersReduced = Boolean(useReducedMotion());

  const [menuOpen, setMenuOpen] = useState(false);
  const [previousPathname, setPreviousPathname] = useState(pathname);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  // Reset stale dialog state when navigation changes without a link click.
  // This is a conditional render-time state adjustment, not an effect.
  if (pathname !== previousPathname) {
    setPreviousPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);

    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) closeMenu();
    };

    media.addEventListener("change", handleResize);
    return () => media.removeEventListener("change", handleResize);
  }, [closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    const getFocusableElements = () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0);

    const focusFirst = () =>
      getFocusableElements()[0]?.focus({
        preventScroll: true,
      });

    focusFirst();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      const elements = getFocusableElements();
      if (!elements.length) return;

      const first = elements[0];
      const last = elements[elements.length - 1];
      const active = document.activeElement;

      if (!elements.some((element) => element === active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);

      if (previousFocus?.isConnected && previousFocus.getClientRects().length) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [menuOpen, closeMenu]);

  return {
    scrolled,
    menuOpen,
    prefersReduced,
    menuRef,
    toggleMenu,
    closeMenu,
  };
}
