import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export default function CreatorNotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <div className="aero-card w-full rounded-[20px] p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#142D40]">
            Creator not found
          </h1>
          <p className="font-sans text-[15px] text-[#5C7487]">
            No creator profile matches that username.
          </p>
          <Button asChild variant="primary" size="md">
            <Link href="/discover">Explore Discover</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
