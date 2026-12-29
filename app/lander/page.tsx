import { Suspense } from "react";
import { CTA } from "./_sections/CTABand";
import { Footer } from "./_sections/Footer";
import { Header } from "./_sections/Header";
import { Hero } from "./_sections/Hero";
import { LiveDemo } from "./_sections/LiveDemo";
import { Manifesto } from "./_sections/Manifesto";
import { BallotExamples } from "./_sections/BallotExamples";
import { Method } from "./_sections/Method";

export default function Lander() {
  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-950 antialiased selection:bg-emerald-200 selection:text-emerald-950">
      <style>{`
        @keyframes shine {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
      <Header />
      <main>
        <Hero />
        <BallotExamples />

        <Manifesto />
        <Method />
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-10 lg:py-32">
              <div className="h-100 rounded-xl border border-stone-100 bg-stone-50" />{" "}
              Loading...
            </div>
          }
        >
          <LiveDemo />
        </Suspense>
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
