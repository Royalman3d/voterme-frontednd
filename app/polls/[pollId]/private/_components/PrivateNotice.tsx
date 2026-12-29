import Link from "next/link";

export default function PrivateNotice({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="mx-auto w-full max-w-md flex-1 px-6 py-16">
      <div className="rounded-xl border border-stone-300 bg-white p-7 shadow-xs">
        <h1 className="font-display text-xl font-semibold tracking-[-0.02em] text-stone-950">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{body}</p>
        <Link
          href="/polls"
          className="mt-6 inline-flex items-center rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
        >
          Return to polls
        </Link>
      </div>
    </div>
  );
}
