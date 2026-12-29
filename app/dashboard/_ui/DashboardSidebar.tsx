"use client";
import { useMyProfile } from "@/api/user/hooks";
import Avatar from "@/components/ui/Avatar";
import { Wordmark } from "@/components/ui/Wordmark";
import { PlusIcon, SignOutIcon, XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { DASHBOARD_NAV } from "./tabs";
import { DashboardAuthStatus } from "@/lib/context/DashboardAuth";

type SidebarProps = {
  account: ReturnType<typeof useMyProfile>["data"];
  authStatus: DashboardAuthStatus;
  confirmingLogout: boolean;
  setConfirmingLogout: (value: boolean) => void;
  handleLogout: () => void;
  isActive: (to: string) => boolean;
  mobile?: boolean;
  onClose: () => void;
  pending: boolean;
};
export function DashboardSidebar({
  account,
  authStatus,
  confirmingLogout,
  setConfirmingLogout,
  handleLogout,
  isActive,
  mobile = false,
  onClose,
  pending,
}: SidebarProps) {
  const displayName =
    account?.full_name ??
    account?.username ??
    (authStatus === "checking" ? "Checking account…" : "Your account");

  const avatarInitial = account ? displayName.charAt(0) || "?" : "?";

  const navLinks = (onNavigate?: () => void) =>
    DASHBOARD_NAV.map((item) => {
      const Icon = item.icon;
      const active = isActive(item.to);

      return (
        <Link
          key={item.label}
          href={item.to}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
            active
              ? "bg-[#e8f0e9] text-forest shadow-[inset_3px_0_0_#1a4d2e]"
              : "text-[#737b72] hover:bg-white hover:text-ink"
          }`}
        >
          <Icon
            className={`h-4.25 w-4.25 shrink-0 ${
              active
                ? "text-forest"
                : "text-[#929a90] group-hover:text-[#526653]"
            }`}
          />
          <span>{item.label}</span>
          {active && (
            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-forest" />
          )}
        </Link>
      );
    });

  return (
    <>
      <div className="flex h-19 flex-none items-center justify-between px-6">
        <Wordmark />
        {mobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#69766b] transition hover:bg-[#f0f3ed]"
          >
            <XIcon className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      <div className="mx-5 border-t border-[#edf0e9]" />

      <div className="px-5 pt-6">
        <p className="px-2 text-[10px] font-semibold tracking-normal text-soft">
          Workspace
        </p>
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#e9eee7] bg-white/80 p-3 shadow-sm">
          <Avatar
            src={account?.avatar_url}
            initial={avatarInitial}

            className="grid h-8 w-8 place-items-center rounded-full text-xs font-semibold text-[#285237] ring-2 ring-white"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#29372d]">
              {displayName}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-[#929a90]">
              Personal workspace
            </p>
          </div>
        </div>
      </div>

      <nav
        aria-label="Dashboard navigation"
        className="min-h-0 flex-1 overflow-y-auto px-5 pt-8"
      >
        <p className="px-2 pb-3 text-[10px] font-semibold tracking-normal text-soft">
          Menu
        </p>
        <div className="space-y-1">
          {navLinks(mobile ? onClose : undefined)}
        </div>
      </nav>

      <div className="flex-none px-5 pb-5">
        <div className="overflow-hidden rounded-xl bg-forest-deep p-4 text-white shadow-sm">
          <div className="flex items-center gap-2 text-[#c8dfce]">
            <span className="text-[10px] font-semibold tracking-normal">
              Keep things clear
            </span>
          </div>
          <p className="mt-2 text-[13px] font-semibold leading-5">
            Every vote deserves a proper record.
          </p>
          <p className="mt-1 text-[11px] leading-4 text-white/55">
            Set up a ballot when you&apos;re ready.
          </p>
          <Link
            href="/dashboard/polls/new"
            onClick={mobile ? onClose : undefined}
            className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#d9ebdc] px-3 py-2.5 text-xs font-semibold text-forest-deep transition hover:bg-white"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Create a ballot
          </Link>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-xl">
          {!confirmingLogout ? (
            <div className="flex items-center gap-3 px-2 py-2">
              <Link
                href="/dashboard/settings"
                onClick={mobile ? onClose : undefined}
                aria-label="Account settings"
                className="-m-1 flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 transition hover:bg-white"
              >
                <Avatar
                  src={account?.avatar_url}
                  initial={avatarInitial}

                  className="size-8 rounded-full text-[11px] ring-2 ring-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-[#39463b]">
                    {account?.username ??
                      (authStatus === "checking"
                        ? "Checking account…"
                        : "Account settings")}
                  </p>
                  <p className="text-[10px] text-[#9aa197]">Account settings</p>
                </div>
              </Link>

              <button
                type="button"
                disabled={authStatus !== "authenticated" || pending}
                onClick={() => setConfirmingLogout(true)}
                aria-label="Sign out"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-[#899287] transition hover:bg-white hover:text-[#b4532f]"
              >
                <SignOutIcon className="size-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-2 py-2">
              <p className="min-w-0 flex-1 truncate text-[11px] font-semibold text-[#39463b]">
                Sign out?
              </p>
              <button
                type="button"
                onClick={() => setConfirmingLogout(false)}
                disabled={pending}
                className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-white hover:text-ink disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={pending}
                className="rounded-lg bg-forest px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-forest-deep disabled:opacity-60"
              >
                {pending ? "Signing out…" : "Sign out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );

  // Keep the route slot mounted while the profile check is resolving.
}
