"use client";
import { useLogout } from "@/services/auth/hooks";
import { useMyProfile } from "@/services/user/hooks";
import { GearSixIcon, ListIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { isAxiosError } from "axios";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DASHBOARD_NAV } from "./tabs";
import { DashboardAuthStatus, DashboardAuthContext } from "@/lib/context/DashboardAuth";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [previousPathname, setPreviousPathname] = useState(pathname);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { data: me, isPending, isFetching, error, refetch } = useMyProfile();
  const logout = useLogout();

  // Reset navigation UI on route changes while keeping the layout mounted.
  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setDrawerOpen(false);
    setConfirmingLogout(false);
    setLogoutError("");
  }

  // A previous 401 may still be cached while the profile is rechecking.
  // Wait for that request to settle before deciding the session is invalid.
  const unauthorized =
    isAxiosError(error) && error.response?.status === 401;

  const authStatus: DashboardAuthStatus =
    logout.isSuccess
      ? "signed-out"
      : unauthorized
        ? isFetching
          ? "checking"
          : "signed-out"
        : me?.id
          ? "authenticated"
          : isPending || isFetching
            ? "checking"
            : "error";

  const account =
    authStatus === "authenticated" ? me : undefined;

  const signedOut = authStatus === "signed-out";

  const handleLogout = () => {
    if (!account || logout.isPending) return;
    setLogoutError("");
    logout.mutate(undefined, {
      onError: () => setLogoutError("Sign out failed. Please try again."),
    });
  };

  useEffect(() => {
    if (authStatus === "signed-out") {
      window.location.replace("/auth/sign-in");
    }
  }, [authStatus]);



  useEffect(() => {
    if (signedOut) router.replace("/auth/sign-in");
  }, [signedOut, router]);

  useEffect(() => {
    if (!drawerOpen) return;

    const drawer = drawerRef.current;
    const trigger = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;

    const getFocusable = () =>
      drawer
        ? Array.from(
          drawer.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
        : [];

    getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        return;
      }
      if (event.key === "Tab" && drawer) {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first || !drawer.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !drawer.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [drawerOpen]);

  const isActive = (to: string) =>
    to === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === to || pathname.startsWith(to + "/");
  const activeItem = DASHBOARD_NAV.find((item) => isActive(item.to));
  const ActiveIcon = activeItem?.icon ?? SquaresFourIcon;
  const pageTitle = activeItem?.label ?? "Dashboard";
  const sidebarProps = {
    account,
    authStatus,
    confirmingLogout,
    setConfirmingLogout,
    handleLogout,
    isActive,
    onClose: () => setDrawerOpen(false),
    pending: logout.isPending,
  };
  return (
    <DashboardAuthContext.Provider
      value={{
        status: authStatus,
        retry: () => void refetch(),
      }}
    >
      <div className="min-h-dvh bg-app font-sans text-ink antialiased selection:bg-[#d5e7d8] selection:text-[#173b24] lg:grid lg:h-dvh lg:grid-cols-[268px_minmax(0,1fr)] lg:overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="relative hidden h-full min-h-0 flex-col border-r border-line bg-surface lg:flex">
          <DashboardSidebar {...sidebarProps} />
        </aside>

        {/* Mobile navigation */}

        {drawerOpen && (
          <>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 cursor-default bg-[#17271b]/35 backdrop-blur-[3px] lg:hidden"
            />
            <aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-[min(88vw,300px)] flex-col border-r border-line bg-surface shadow-sm lg:hidden"
            >
              <DashboardSidebar {...sidebarProps} mobile />
            </aside>
          </>
        )}

        {/* Main area */}
        <div className="flex min-h-dvh min-w-0 flex-col lg:h-full lg:min-h-0">
          <header className="sticky top-0 z-30 flex h-19 flex-none items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#667368] transition hover:bg-white hover:text-forest lg:hidden"
            >
              <ListIcon className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 items-center gap-3">
              <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-forestTint sm:grid">
                <ActiveIcon className="size-4.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-[17px] font-semibold leading-tight tracking-[-0.03em] text-ink">
                  {pageTitle}
                </p>
              </div>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              <Link
                href="/dashboard/settings"
                aria-label="Open account settings"
                className="relative grid h-10 w-10 place-items-center rounded-xl border border-transparent text-[#748075] transition hover:border-[#e8ece5] hover:bg-white hover:text-forest"
              >
                <GearSixIcon className="h-4.25 w-4.25" />
              </Link>
            </div>
          </header>

          {logoutError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 sm:px-6 lg:px-9"
            >
              <span>{logoutError}</span>
              <button
                type="button"
                onClick={() => setLogoutError("")}
                className="font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto min-h-full w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9 lg:py-9">
              {children}
            </div>
          </main>
        </div>
      </div>
    </DashboardAuthContext.Provider>
  );
}

export default DashboardLayout;
