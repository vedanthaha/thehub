"use client";

import * as React from "react";
import Link from "next/link";
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  Download,
  ExternalLink,
  Settings,
  LogOut,
  FolderOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ProjectStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { SectionEyebrow } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

export interface DashboardProjectItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  status: ProjectStatus;
  version: string;
  views_count: number;
  downloads_count: number;
  updated_at: string;
}

interface DashboardClientProps {
  supabaseConfigured: boolean;
  userEmail: string | null;
  profile: {
    username: string;
    displayName: string;
  } | null;
  initialProjects: DashboardProjectItem[];
}

export function DashboardClient({
  supabaseConfigured,
  userEmail,
  profile,
  initialProjects,
}: DashboardClientProps) {
  const [projects, setProjects] = React.useState(initialProjects);
  const [tab, setTab] = React.useState<"published" | "drafts">("published");
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const published = projects.filter((p) => p.status === "published" || p.status === "pending_review");
  const drafts = projects.filter((p) => p.status === "draft" || p.status === "rejected" || p.status === "archived");

  const totalViews = projects.reduce((acc, p) => acc + (p.views_count || 0), 0);
  const totalDownloads = projects.reduce((acc, p) => acc + (p.downloads_count || 0), 0);

  const handleDelete = async (id: string) => {
    if (!supabaseConfigured) return;
    setDeletingId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (!error) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  const activeList = tab === "published" ? published : drafts;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionEyebrow>Creator Studio</SectionEyebrow>
          <h1 className="mt-1 font-display text-[32px] font-bold tracking-[-0.025em] text-[#142D40] sm:text-[38px]">
            {profile?.displayName ? `Welcome back, ${profile.displayName}` : "Creator Dashboard"}
          </h1>
          <p className="mt-1 font-sans text-[15px] text-[#5C7487]">
            {userEmail ?? "Connect Supabase to manage live drafts, releases, and analytics."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link href="/settings/profile">
              <Settings className="h-4 w-4" />
              Profile Settings
            </Link>
          </Button>
          {profile?.username && (
            <Button asChild variant="glass" size="sm">
              <Link href={`/u/${profile.username}`}>
                Public Profile
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
          <Button asChild variant="primary" size="sm">
            <Link href="/submit">
              <Plus className="h-4 w-4" />
              New Project
            </Link>
          </Button>
          {supabaseConfigured && userEmail && (
            <form action="/auth/signout" method="post">
              <Button type="submit" variant="ghost" size="sm">
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </form>
          )}
        </div>
      </div>

      {!supabaseConfigured && (
        <div className="rounded-xl border border-[#D6E6F2] bg-[#F5FBFE] p-4 font-sans text-[14px] text-[#455E72]">
          <strong className="font-semibold text-[#142D40]">Supabase not configured:</strong>{" "}
          Analytics and project lists below reflect real database records only—no synthetic numbers are shown. Configure <code className="font-mono text-[12.5px]">.env.local</code> per <code className="font-mono text-[12.5px]">docs/SUPABASE_SETUP.md</code> to enable live persistence.
        </div>
      )}

      {/* Overview Metrics (Genuine Recorded Events Only) */}
      <section aria-label="Overview metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Published & in review", value: published.length, icon: FolderOpen },
          { label: "Saved drafts", value: drafts.length, icon: Edit3 },
          { label: "Recorded views", value: totalViews, icon: Eye },
          { label: "Download-link clicks", value: totalDownloads, icon: Download },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="aero-card rounded-[16px] p-5 space-y-2">
              <div className="flex items-center justify-between text-[#5C7487]">
                <span className="font-sans text-[13.5px] font-medium">{stat.label}</span>
                <Icon className="h-4 w-4 text-[#248DD4]" />
              </div>
              <p className="font-display text-[28px] font-bold text-[#142D40] tabular-nums">
                {stat.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Projects & Drafts */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#D6E6F2] pb-3">
          <button
            type="button"
            onClick={() => setTab("published")}
            className={cn(
              "rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium cursor-pointer",
              tab === "published"
                ? "bg-[#142D40] text-white"
                : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
            )}
          >
            My Projects ({published.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("drafts")}
            className={cn(
              "rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium cursor-pointer",
              tab === "drafts"
                ? "bg-[#248DD4] text-white"
                : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
            )}
          >
            Drafts ({drafts.length})
          </button>
        </div>

        {activeList.length === 0 ? (
          <div className="aero-card rounded-[18px] p-12 text-center space-y-3">
            <h2 className="font-display text-[20px] font-bold text-[#142D40]">
              {tab === "published" ? "No published projects yet" : "No saved drafts"}
            </h2>
            <p className="mx-auto max-w-md font-sans text-[15px] text-[#5C7487]">
              {tab === "published"
                ? "Import a GitHub repository or create a new project listing to share your work."
                : "Unfinished submissions saved during publishing will appear here."}
            </p>
            <Button asChild variant="primary" size="md" className="mt-2">
              <Link href="/submit">
                <Plus className="h-4 w-4" />
                Submit a Project
              </Link>
            </Button>
          </div>
        ) : (
          <div className="aero-card overflow-hidden rounded-[18px] divide-y divide-[#D6E6F2]">
            {activeList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h3 className="truncate font-display text-[17px] font-bold text-[#142D40]">
                      {item.name}
                    </h3>
                    <span className="font-mono text-[12px] text-[#5C7487]">
                      {item.version} · {item.status}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-sans text-[14px] text-[#5C7487]">
                    {item.tagline || "No tagline"}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/submit?draft=${item.id}`}>
                      <Edit3 className="h-3.5 w-3.5" />
                      {item.status === "draft" ? "Resume" : "Edit"}
                    </Link>
                  </Button>
                  {item.status === "published" && (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/projects/${item.slug}`}>View</Link>
                    </Button>
                  )}
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#D6E6F2] bg-white text-[#9A3A2E] hover:bg-[#FDF0EE] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
