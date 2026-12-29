export default function PollDetailSkeleton() {
  return (
    <section className="mx-auto w-full max-w-6xl">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-32 rounded-full bg-[#e6ebe3]" />
        <div className="h-60 w-full rounded-xl bg-[#e6ebe3]" />
        <div className="h-10 w-2/3 rounded-xl bg-[#e6ebe3]" />
        <div className="h-10 w-64 rounded-xl bg-[#e6ebe3]" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)]">
          <div className="h-80 rounded-xl bg-[#e6ebe3]" />
          <div className="space-y-4">
            <div className="h-36 rounded-xl bg-[#e6ebe3]" />
            <div className="h-44 rounded-xl bg-[#e6ebe3]" />
          </div>
        </div>
      </div>
    </section>
  );
}
