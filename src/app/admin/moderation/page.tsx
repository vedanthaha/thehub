import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ModerationClient } from "@/components/admin/moderation-client";

export const metadata: Metadata = {
  title: "Moderation — The Hub",
};

export default async function AdminModerationPage() {
  if (!isSupabaseServerConfigured()) {
    redirect("/");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin/moderation");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
          <div className="aero-card rounded-[20px] p-8 space-y-4">
            <h1 className="font-display text-2xl font-bold text-[#142D40]">
              Administrator access required
            </h1>
            <p className="font-sans text-[15px] text-[#5C7487]">
              This moderation workspace is restricted to authorized administrators.
            </p>
            <Button asChild variant="primary" size="md">
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const [{ data: queue }, { data: reports }, { data: logs }] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, slug, tagline, status, created_at")
      .eq("status", "pending_review")
      .order("created_at", { ascending: true }),
    supabase
      .from("reports")
      .select("id, project_id, reason, status, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("moderation_logs")
      .select("id, project_id, action, note, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <ModerationClient
          initialQueue={queue ?? []}
          initialReports={reports ?? []}
          initialLogs={logs ?? []}
        />
      </main>
      <Footer />
    </div>
  );
}
