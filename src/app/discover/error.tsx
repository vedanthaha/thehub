"use client";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function DiscoverError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="aero-card w-full rounded-[20px] p-8 sm:p-10 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#142D40]">
            Unable to load the software directory
          </h1>
          <p className="font-sans text-[15px] text-[#5C7487]">
            Something interrupted loading the project catalogue. Please try
            again.
          </p>
          <Button variant="primary" size="md" onClick={reset}>
            Try again
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
