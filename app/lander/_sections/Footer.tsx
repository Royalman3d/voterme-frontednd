import { Wordmark } from "@/components/ui/Wordmark";

export function Footer() {
  return (
    <footer className="border-t border-stone-300 bg-[#f5f1ea]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between lg:px-10">
        <Wordmark />
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-stone-500">
          {[
            ["Method", "#method"],
            ["Try a ballot", "#demo"],
            ["Browse polls", "/polls"],
          ].map(([l, href]) => (
            <a
              key={l}
              href={href}
              className="transition-colors hover:text-stone-950"
            >
              {l}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
