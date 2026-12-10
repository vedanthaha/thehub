import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function DiscoverLoading() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4 max-w-2xl animate-pulse">
          <div className="h-4 w-32 rounded bg-[#D6E6F2]" />
          <div className="h-12 w-3/4 rounded-lg bg-[#D6E6F2]/80" />
          <div className="h-5 w-full rounded bg-[#D6E6F2]/60" />
          <div className="h-12 w-full rounded-2xl bg-white/80 border border-[#D6E6F2]" />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="aero-card rounded-[18px] p-5 space-y-4"
            >
              <div className="aspect-[16/10] w-full rounded-[12px] bg-[#E2F0FA]" />
              <div className="h-3.5 w-24 rounded bg-[#D6E6F2]" />
              <div className="h-6 w-2/3 rounded bg-[#D6E6F2]/80" />
              <div className="h-4 w-full rounded bg-[#E2F0FA]" />
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
