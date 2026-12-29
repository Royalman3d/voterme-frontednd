"use client";

import { useCreatePoll, useUpdatePoll } from "@/services/poll/hookshooks";
import {
  PollCreateSchema,
  PollUpdateSchema,
  type Poll,
  type PollCreate,
  type PollUpdate,
} from "@/services/poll/typestypes";
import { useDeleteImage, useUploadImage } from "@/services/uploads/hookshooks";
import { MAX_IMAGE_BYTES, POLL_CATEGORIES } from "@/lib/data.poll";
import { getErrorMessage } from "@/lib/helpers/error";
import { useEffect, useId, useRef, useState } from "react";
import z from "zod";
import {
  formSchema,
  fromLocal,
  initialForm,
  patchFor,
  tags,
  uncertain,
  type FormState,
  type Props,
} from "./model";
export function usePollEditor({ poll, onSaved, onClose }: Omit<Props, "open">) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [base] = useState(() => initialForm(poll));
  const [form, setForm] = useState(base);
  const nextKey = useRef(base.options.length);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [warning, setWarning] = useState("");
  const [action, setAction] = useState<
    "upload" | "remove" | "save" | "close" | null
  >(null);
  const actionLock = useRef(false);
  const stagedIds = useRef(new Set<string>());
  const protectedIds = useRef(new Set<string>());
  const activeImage = useRef<string | null>(null);

  const create = useCreatePoll();
  const update = useUpdatePoll(poll?.id ?? 0);
  const upload = useUploadImage();
  const remove = useDeleteImage();

  const busy = action !== null;
  const canResizeOptions = !poll;
  const opensLocked = Boolean(poll?.opens_at);
  const categories = [
    ...new Set([
      ...(form.category ? [form.category] : []),
      ...POLL_CATEGORIES.filter((c) => c !== "All"),
    ]),
  ];
  const changed = !poll || Object.keys(patchFor(base, form)).length > 0;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
    setServerError("");
  }

  function start(kind: NonNullable<typeof action>) {
    if (actionLock.current) return false;
    actionLock.current = true;
    setAction(kind);
    setServerError("");
    return true;
  }

  function finish() {
    actionLock.current = false;
    setAction(null);
  }

  // Only delete uploads made by this editing session and never a potentially saved cover.
  async function cleanup(keep: string | null) {
    let failed = false;
    for (const id of stagedIds.current) {
      if (id === keep || protectedIds.current.has(id)) continue;
      try {
        await remove.mutateAsync(id);
        stagedIds.current.delete(id);
      } catch {
        failed = true;
      }
    }
    return failed;
  }

  async function requestClose() {
    if (!start("close")) return;
    try {
      if (await cleanup(null)) {
        setServerError(
          "Couldn’t remove an unused upload. Try closing again, or leave without deleting it."
        );
        setWarning("Unused uploads can be cleaned up on the server.");
        return;
      }
      onClose();
    } finally {
      finish();
    }
  }

  async function changeImage(file: File | undefined) {
    if (!file || actionLock.current) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setServerError("Choose a PNG, JPEG or WebP image.");
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      setServerError(
        `Choose a non-empty image under ${(MAX_IMAGE_BYTES / 1048576).toFixed(
          0
        )} MB.`
      );
      return;
    }
    if (!start("upload")) return;
    try {
      const { data } = await upload.mutateAsync(file);
      stagedIds.current.add(data.public_id);
      activeImage.current = data.public_id;
      setField("thumbUrl", data.url);
      setWarning(
        (await cleanup(data.public_id))
          ? "The new cover is ready. A previous unused upload could not be removed."
          : ""
      );
    } catch (error) {
      setServerError(
        error instanceof z.ZodError
          ? "The upload response did not contain a valid URL and public ID."
          : getErrorMessage(error)
      );
    } finally {
      finish();
    }
  }

  async function clearImage() {
    if (!start("remove")) return;
    try {
      activeImage.current = null;
      setField("thumbUrl", "");
      setWarning(
        (await cleanup(null))
          ? "Cover removed from the form. An unused upload could not be deleted."
          : ""
      );
    } finally {
      finish();
    }
  }

  async function submit() {
    if (actionLock.current) return;
    const parsed = formSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        next[key] ??= issue.message;
      }
      setErrors(next);
      setServerError("Check the highlighted fields before saving.");
      requestAnimationFrame(() =>
        dialog.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus()
      );
      return;
    }
    const opens =
      poll && form.opensAt === base.opensAt
        ? poll.opens_at
        : fromLocal(form.opensAt);
    const closes =
      poll && form.closesAt === base.closesAt
        ? poll.closes_at
        : fromLocal(form.closesAt);
    if (opens && closes && Date.parse(closes) <= Date.parse(opens)) {
      setErrors({ closesAt: "Closing must be after opening." });
      setServerError("Check the poll schedule before saving.");
      requestAnimationFrame(() =>
        dialog.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus()
      );
      return;
    }
    if (poll && !changed) return;

    // Validate the API payload before the request starts. Local validation
    // errors must not be mistaken for an uncertain server-side commit.
    let request:
      | { kind: "update"; body: PollUpdate }
      | { kind: "create"; body: PollCreate };

    try {
      request = poll
        ? { kind: "update", body: PollUpdateSchema.parse(patchFor(base, form)) }
        : {
            kind: "create",
            body: PollCreateSchema.parse({
              title: parsed.data.title,
              question: parsed.data.question,
              category: parsed.data.category,
              context: parsed.data.context,
              tags: tags(form.tags),
              thumb_url: form.thumbUrl || null,
              options: parsed.data.options,
              opens_at: opens,
              closes_at: closes,
              private: form.private,
              anonymous: form.anonymous,
              status: "open",
            }),
          };
    } catch {
      setServerError("Check the poll details before saving.");
      return;
    }

    if (!start("save")) return;
    setErrors({});
    let saved: Poll;
    try {
      saved =
        request.kind === "update"
          ? await update.mutateAsync(request.body)
          : await create.mutateAsync(request.body);
    } catch (error) {
      // A transport/server error can happen after a commit. Keep its cover intact.
      if (uncertain(error)) {
        if (activeImage.current) protectedIds.current.add(activeImage.current);
        setServerError(
          "Couldn’t confirm the save. Check your polls before retrying to avoid duplicate ballots."
        );
      } else {
        setServerError(getErrorMessage(error));
      }
      finish();
      return;
    }
    if (activeImage.current) protectedIds.current.add(activeImage.current);
    try {
      await cleanup(activeImage.current);
    } finally {
      finish();
    }
    // Some parents pass the same close callback as both handlers.
    try {
      onSaved?.(saved);
    } finally {
      if (onSaved !== onClose) onClose();
    }
  }

  return {
    poll,
    dialog,
    titleId,
    form,
    errors,
    serverError,
    warning,
    action,
    busy,
    canResizeOptions,
    opensLocked,
    categories,
    changed,
    requestClose,
    changeImage,
    clearImage,
    submit,
    setField,
    nextKey,
  };
}
export type Editor = ReturnType<typeof usePollEditor>;
