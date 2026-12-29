import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PrivateNotice from "./_components/PrivateNotice";
import PrivatePoll from "./_components/PrivatePoll";

export const metadata: Metadata = {
  title: "Private ballot | Voterme",
  description: "Access a private ballot with your invitation passkey.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type PageProps = {
  params: Promise<{ pollId: string }>;
  searchParams: Promise<{ idfx?: string | string[] }>;
};

async function Invitation({ params, searchParams }: PageProps) {
  const [{ pollId }, query] = await Promise.all([params, searchParams]);
  const id = /^\d+$/.test(pollId) ? Number(pollId) : NaN;

  if (!Number.isSafeInteger(id) || id <= 0) {
    return (
      <PrivateNotice
        title="Poll not found"
        body="This link doesn’t point to a valid poll. Check the address, or ask the organiser to send it again."
      />
    );
  }

  const identifier = typeof query.idfx === "string" ? query.idfx : "";

  return (
    <PrivatePoll
      key={`${id}:${identifier}`}
      pollId={id}
      initialIdentifier={identifier}
    />
  );
}

export default function Page(props: PageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-5xl px-6 pt-6 lg:px-10">
        <Link
          href="/polls"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30"
        >
          <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
          All polls
        </Link>
      </header>
      <Suspense
        fallback={
          <div
            role="status"
            className="mx-auto w-full max-w-md flex-1 px-6 py-12 lg:py-16"
          >
            <span className="sr-only">Loading invitation…</span>
            <div
              aria-hidden="true"
              className="motion-safe:animate-pulse space-y-5"
            >
              <div className="mx-auto h-11 w-11 rounded-full bg-stone-200" />
              <div className="h-10 rounded-xl bg-stone-200" />
              <div className="h-64 rounded-xl border border-stone-300 bg-white" />
            </div>
          </div>
        }
      >
        <Invitation {...props} />
      </Suspense>
    </div>
  );
}
