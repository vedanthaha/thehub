import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="aero-card w-full rounded-[20px] p-8 sm:p-12 space-y-5">
          <p className="font-mono text-[13px] font-medium text-[#248DD4]">404</p>
          <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#142D40]">
            Project not found
          </h1>
          <p className="mx-auto max-w-md font-sans text-[16px] leading-relaxed text-[#5C7487]">
            The project you are looking for may have been moved, archived, or
            the URL slug does not match any published software on The Hub.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild variant="primary" size="md">
              <Link href="/discover">Explore Discover</Link>
            </Button>
            <Button asChild variant="outline" size="md">
              <Link href="/">Return Home</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
