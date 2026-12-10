import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  DashboardClient,
  DashboardProjectItem,
} from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "Creator Studio — The Hub",
};

export default async function DashboardPage() {
  const configured = isSupabaseServerConfigured();
  let userEmail: string | null = null;
  let profile: { username: string; displayName: string } | null = null;
  let initialProjects: DashboardProjectItem[] = [];

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login?next=/dashboard");
    }

    userEmail = user.email ?? null;

    const [{ data: prof }, { data: projs }] = await Promise.all([
      supabase
        .from("profiles")
        .select("username, display_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("projects")
        .select("id, slug, name, tagline, status, version, views_count, downloads_count, updated_at")
        .eq("owner_id", user.id)
        .order("updated_at", { ascending: false }),
    ]);

    if (prof) {
      profile = {
        username: prof.username,
        displayName: prof.display_name || prof.username,
      };
    }

    if (projs) {
      initialProjects = projs as DashboardProjectItem[];
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <DashboardClient
          supabaseConfigured={configured}
          userEmail={userEmail}
          profile={profile}
          initialProjects={initialProjects}
        />
      </main>
      <Footer />
    </div>
  );
}
