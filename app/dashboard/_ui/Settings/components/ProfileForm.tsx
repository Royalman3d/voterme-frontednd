"use client";

import { useSetAvatar, useUpdateProfile } from "@/services/user/hooks";
import type { ProfileUpdate, UserProfile } from "@/services/user/types";
import Avatar from "@/components/ui/Avatar";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/data.poll";
import { CameraIcon, CheckIcon, SpinnerGapIcon } from "@phosphor-icons/react";
import { useRef, useState, type FormEvent } from "react";
import { errorMessage } from "../../error";
import { DASHBOARD_CARD } from "../../style";
import { primary } from "../styles";

const field =
  "mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink outline-none transition focus:border-[#9db8a1] focus:ring-4 focus:ring-forest/[0.06] disabled:opacity-60";

function ProfileForm({ profile }: { profile: UserProfile }) {
  const update = useUpdateProfile();
  const avatar = useSetAvatar();

  const [draft, setDraft] = useState<Partial<ProfileUpdate>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fileInput = useRef<HTMLInputElement>(null);

  const busy = update.isPending || avatar.isPending;

  const name = draft.full_name ?? profile.full_name ?? "";
  const username = draft.username ?? profile.username ?? "";

  const dirty =
    name.trim() !== (profile.full_name ?? "") ||
    username.trim() !== (profile.username ?? "");

  // ---- update profile ----

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy || !dirty) return;

    setError("");
    setMessage("");

    const fullName = name.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (!fullName || !cleanUsername) {
      setError("Full name and username are required.");
      return;
    }

    if (fullName.length > 200) {
      setError("Full name must be 200 characters or fewer.");
      return;
    }

    if (!/^[a-z0-9_.-]{3,50}$/.test(cleanUsername)) {
      setError(
        "Username must be 3–50 characters using letters, numbers, '_', '-', or '.'.",
      );
      return;
    }

    const payload: ProfileUpdate = {
      full_name: fullName,
      username: cleanUsername,
    };

    try {
      await update.mutateAsync(payload);

      setDraft({});
      setMessage("Profile saved.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // ---- upload avatar ----

  async function upload(file?: File) {
    if (!file || busy) return;

    setError("");
    setMessage("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }

    if (!file.size || file.size > MAX_IMAGE_BYTES) {
      setError("Choose a valid image up to 4 MB.");
      return;
    }

    try {
      await avatar.mutateAsync(file);

      setMessage("Profile picture updated.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // ---- discard changes ----

  function discard() {
    setDraft({});
    setError("");
    setMessage("");
  }

  return (
    <div className={`${DASHBOARD_CARD} mt-9 max-w-3xl overflow-hidden`}>
      {/* Profile picture */}

      <div className="border-b border-line p-6 sm:p-8">
        <h2 className="text-[15px] font-semibold text-ink">Profile picture</h2>

        <div className="mt-5 flex flex-wrap items-center gap-5">
          <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full text-forest">
            <Avatar
              src={profile.avatar_url ?? undefined}
              className="h-full w-full object-cover"
              initial={
                profile.full_name?.charAt(0) ||
                profile.username?.charAt(0) ||
                "?"
              }
            />

            {avatar.isPending && (
              <div className="absolute inset-0 grid place-items-center bg-black/40">
                <SpinnerGapIcon
                  aria-hidden="true"
                  className="h-6 w-6 animate-spin text-white"
                />
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              className={primary}
            >
              {avatar.isPending ? (
                <SpinnerGapIcon
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                />
              ) : (
                <CameraIcon aria-hidden="true" className="h-4 w-4" />
              )}

              {avatar.isPending ? "Uploading..." : "Change photo"}
            </button>

            <p className="mt-2 text-xs text-muted">
              JPG, PNG or WebP. Max 4 MB.
            </p>
          </div>

          <input
            ref={fileInput}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = "";

              void upload(file);
            }}
          />
        </div>
      </div>

      {/* Personal information */}

      <form onSubmit={save} className="p-6 sm:p-8">
        <h2 className="text-[15px] font-semibold text-ink">
          Personal information
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-semibold text-ink">
            Full name
            <input
              type="text"
              required
              disabled={busy}
              autoComplete="name"
              className={field}
              value={name}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setMessage("");
                setError("");
                setDraft((d) => ({ ...d, full_name: value }));
              }}
            />
          </label>

          <label className="text-xs font-semibold text-ink">
            Username
            <input
              type="text"
              required
              disabled={busy}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className={field}
              value={username}
              onChange={(e) => {
                const value = e.currentTarget.value;
                setMessage("");
                setError("");
                setDraft((d) => ({ ...d, username: value }));
              }}
            />
            <span className="mt-2 block text-[11px] font-normal text-muted">
              Your unique username on Voterme.
            </span>
          </label>
        </div>

        {/* Account information */}

        <div className="mt-8 border-t border-line pt-6">
          <h2 className="text-[15px] font-semibold text-ink">
            Account information
          </h2>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted">Account roles</span>

            <div className="flex flex-wrap gap-2">
              {profile.role.map((role: string) => (
                <span
                  key={role}
                  className="rounded-full border border-[#dce9dc] bg-forestTint px-3 py-1 text-[11px] font-semibold capitalize text-forest"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted">Member since</span>

            <span className="text-xs font-semibold text-ink">
              {new Date(profile.created_at).toLocaleDateString("en-GB", {
                timeZone: "UTC",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Feedback */}

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-700"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mt-5 flex items-center gap-2 rounded-xl bg-forestTint p-3 text-xs font-semibold text-forest"
          >
            <CheckIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
            {message}
          </p>
        )}

        {/* Actions */}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <span className="text-[11px] text-muted">
            {dirty ? "You have unsaved changes." : ""}
          </span>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={busy || !dirty}
              onClick={discard}
              className="rounded-xl border border-line px-4 py-2.5 text-xs font-semibold text-muted transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Discard changes
            </button>

            <button type="submit" disabled={busy || !dirty} className={primary}>
              {update.isPending && (
                <SpinnerGapIcon
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                />
              )}

              {update.isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProfileForm;
