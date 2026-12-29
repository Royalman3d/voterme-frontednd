"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { DASHBOARD_CARD } from "../../style";

function Notice({ message }: { message: string }) {
  return (
    <section className="mx-auto w-full max-w-6xl">
      <div
        className={`${DASHBOARD_CARD} flex min-h-64 items-center justify-center px-6 py-20`}
      >
        <div className="text-center">
          <p className="text-[13px] text-muted">{message}</p>
          <Link
            href="/dashboard/polls"
            className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#326343] transition hover:text-forest"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to polls
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Notice;
