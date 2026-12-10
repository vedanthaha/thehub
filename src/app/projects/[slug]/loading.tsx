import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function ProjectDetailLoading() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8 animate-pulse">
        <div className="h-5 w-48 rounded bg-[#D6E6F2]" />
        <div className="mt-8 space-y-3 max-w-2xl">
          <div className="h-10 w-2/3 rounded-lg bg-[#D6E6F2]/80" />
          <div className="h-5 w-full rounded bg-[#D6E6F2]/60" />
        </div>
        <div className="mt-8 aero-card rounded-[20px] p-3">
          <div className="aspect-[16/9] w-full rounded-[14px] bg-[#E2F0FA]" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
