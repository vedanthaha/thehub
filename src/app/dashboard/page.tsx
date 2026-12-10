import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  DashboardClient,
  DashboardProfile,
  DashboardProjectItem,
  DashboardSavedItem,
  DashboardTab,
} from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "Creator Studio — The Hub",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const rawTab = params.tab;
  const initialTab: DashboardTab =
    rawTab === "drafts" || rawTab === "saved" ? rawTab : "projects";

  const configured = isSupabaseServerConfigured();
  let userEmail: string | null = null;
  let profile: DashboardProfile | null = null;
  let initialProjects: DashboardProjectItem[] = [];
  let initialSavedProjects: DashboardSavedItem[] = [];

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login?next=/dashboard");
    }

    userEmail = user.email ?? null;

    const [{ data: prof }, { data: projs }, { data: savedRows }] = await Promise.all([
      supabase
        .from("profiles")
        .select("username, display_name, avatar_url, onboarding_completed_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("projects")
        .select("id, slug, name, tagline, status, version, views_count, downloads_count, updated_at")
        .eq("owner_id", user.id)
        .order("updated_at", { ascending: false }),
      supabase
        .from("bookmarks")
        .select(
          "project_id, created_at, projects(id, slug, name, tagline, version, status, likes_count, updated_at)"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    const meta = user.user_metadata ?? {};
    const fallbackDisplayName =
      prof?.display_name ||
      meta.full_name ||
      meta.name ||
      meta.user_name ||
      prof?.username ||
      user.email ||
      "Creator";

    const fallbackAvatar =
      prof?.avatar_url || meta.avatar_url || meta.picture || null;

    profile = {
      username: prof?.username ?? "",
      displayName: String(fallbackDisplayName),
      avatarUrl: fallbackAvatar,
      profileCompleted: Boolean(prof?.username && prof?.onboarding_completed_at),
    };

    if (projs) {
      initialProjects = projs as DashboardProjectItem[];
    }

    if (savedRows) {
      initialSavedProjects = savedRows
        .map((row) => {
          const proj = Array.isArray(row.projects) ? row.projects[0] : row.projects;
          if (!proj || proj.status !== "published") return null;
          return {
            id: proj.id,
            slug: proj.slug,
            name: proj.name,
            tagline: proj.tagline,
            version: proj.version,
            likes_count: proj.likes_count ?? 0,
            updated_at: proj.updated_at,
          } satisfies DashboardSavedItem;
        })
        .filter((item): item is DashboardSavedItem => item !== null);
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
          initialSavedProjects={initialSavedProjects}
          initialTab={initialTab}
        />
      </main>
      <Footer />
    </div>
  );
}
