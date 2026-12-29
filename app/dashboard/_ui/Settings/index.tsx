"use client";

import { motion } from "motion/react";
import { useMyProfile } from "@/services/user/hooks";
import { EASE } from "@/styles/motion";
import { errorMessage } from "../error";
import ProfileForm from "./components/ProfileForm";
import { primary } from "./styles";

export function Settings() {
  const {
    data: profile,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useMyProfile();

  return (
    <motion.section
      className="mx-auto w-full max-w-6xl"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.055em] text-ink">
        Settings
      </h1>

      <p className="mt-3 text-[13px] leading-6 text-muted">
        Manage your profile and personal information.
      </p>

      {isLoading ? (
        <div
          role="status"
          aria-label="Loading profile"
          className="mt-9 max-w-3xl motion-safe:animate-pulse space-y-4"
        >
          <div className="h-40 rounded-card bg-[#e6ebe3]" />
          <div className="h-72 rounded-card bg-[#e6ebe3]" />
        </div>
      ) : profile ? (
        <ProfileForm key={profile.id} profile={profile} />
      ) : (
        <div
          role="alert"
          className="mt-9 max-w-3xl rounded-card border border-red-200 bg-red-50 p-6 text-sm text-red-800"
        >
          <p className="font-semibold">
            Couldn&apos;t load your profile.
          </p>

          <p className="mt-2 text-xs">
            {error
              ? errorMessage(error)
              : "Profile information unavailable."}
          </p>

          <button
            type="button"
            disabled={isFetching}
            className={`${primary} mt-4 disabled:opacity-50`}
            onClick={() => void refetch()}
          >
            {isFetching ? "Retrying..." : "Retry"}
          </button>
        </div>
      )}
    </motion.section>
  );
}

export default Settings;