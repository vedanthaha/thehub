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
  Bookmark,
  Github,
  Sparkles,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ProjectStatus } from "@/types/database";
import { Button } from "@/components/ui/button";
import { SectionEyebrow } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

export type DashboardTab = "projects" | "drafts" | "saved";

export interface DashboardProfile {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  profileCompleted: boolean;
}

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

export interface DashboardSavedItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  version: string;
  likes_count: number;
  updated_at: string;
}

interface DashboardClientProps {
  supabaseConfigured: boolean;
  userEmail: string | null;
  profile: DashboardProfile | null;
  initialProjects: DashboardProjectItem[];
  initialSavedProjects?: DashboardSavedItem[];
  initialTab?: DashboardTab;
}

export function DashboardClient({
  supabaseConfigured,
  userEmail,
  profile,
  initialProjects,
  initialSavedProjects = [],
  initialTab = "projects",
}: DashboardClientProps) {
  const [projects, setProjects] = React.useState(initialProjects);
  const [savedProjects, setSavedProjects] = React.useState(initialSavedProjects);
  const [tab, setTab] = React.useState<DashboardTab>(initialTab);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [removingSavedId, setRemovingSavedId] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = React.useState(false);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const published = projects.filter((p) => p.status === "published" || p.status === "pending_review");
  const drafts = projects.filter((p) => p.status === "draft" || p.status === "rejected" || p.status === "archived");

  const totalViews = projects.reduce((acc, p) => acc + (p.views_count || 0), 0);
  const totalDownloads = projects.reduce((acc, p) => acc + (p.downloads_count || 0), 0);

  const initials = (profile?.displayName || userEmail || "C")
    .slice(0, 2)
    .toUpperCase();

  const selectTab = (nextTab: DashboardTab, scrollToWorkspace = false) => {
    setTab(nextTab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      window.history.replaceState({}, "", url.toString());
      if (scrollToWorkspace) {
        document.getElementById("dashboard-workspace")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabaseConfigured) return;
    setActionError(null);
    setDeletingId(id);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) {
        setActionError(error.message);
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const handleRemoveBookmark = async (projectId: string) => {
    if (!supabaseConfigured) return;
    setActionError(null);
    setRemovingSavedId(projectId);
    try {
      const res = await fetch(`/api/projects/${projectId}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bookmark" }),
      });
      if (!res.ok) {
        setActionError("Could not remove bookmark. Please try again.");
        return;
      }
      setSavedProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch {
      setActionError("Could not remove bookmark. Please try again.");
    } finally {
      setRemovingSavedId(null);
    }
  };

  const activeList = tab === "projects" ? published : drafts;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-4">
          {profile?.avatarUrl && !avatarFailed ? (
            <img
              src={profile.avatarUrl}
              alt={profile.displayName}
              onError={() => setAvatarFailed(true)}
              className="h-14 w-14 shrink-0 rounded-2xl object-cover border border-[#D2E8F4] shadow-sm"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#59C7DF] to-[#248DD4] font-display text-lg font-bold text-white shadow-sm">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <SectionEyebrow>Creator Studio</SectionEyebrow>
            <h1 className="mt-1 truncate font-display text-[30px] font-bold tracking-[-0.025em] text-[#142D40] sm:text-[36px]">
              {profile?.displayName || userEmail || "Creator Dashboard"}
            </h1>
            <p className="mt-0.5 truncate font-sans text-[14.5px] text-[#5C7487]">
              {profile?.username ? `@${profile.username}` : null}
              {profile?.username && userEmail ? " · " : null}
              {userEmail ?? "Connect Supabase to manage live drafts, releases, and analytics."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link href="/settings/profile">
              <Settings className="h-4 w-4" />
              Edit Profile
            </Link>
          </Button>
          {profile?.profileCompleted && profile?.username ? (
            <Button asChild variant="glass" size="sm">
              <Link href={`/u/${profile.username}`}>
                View Public Profile
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <Button asChild variant="glass" size="sm">
              <Link href="/onboarding">
                <Sparkles className="h-3.5 w-3.5 text-[#248DD4]" />
                Complete Profile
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
                Sign Out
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

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-[#E5B8B2] bg-[#FDF0EE] p-3.5 font-sans text-[13.5px] text-[#9A3A2E]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Overview Metrics (Genuine Recorded Events Only) */}
      <section aria-label="Overview metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Published & in review", value: published.length, icon: FolderOpen, targetTab: "projects" as DashboardTab },
          { label: "Saved drafts", value: drafts.length, icon: Edit3, targetTab: "drafts" as DashboardTab },
          { label: "Recorded views", value: totalViews, icon: Eye, targetTab: "projects" as DashboardTab },
          { label: "Download-link clicks", value: totalDownloads, icon: Download, targetTab: "projects" as DashboardTab },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => selectTab(stat.targetTab, true)}
              className="aero-card rounded-[16px] p-5 space-y-2 text-left transition-all hover:border-[#B6D9EE] hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between text-[#5C7487]">
                <span className="font-sans text-[13.5px] font-medium">{stat.label}</span>
                <Icon className="h-4 w-4 text-[#248DD4]" />
              </div>
              <p className="font-display text-[28px] font-bold text-[#142D40] tabular-nums">
                {stat.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Projects, Drafts & Saved Projects */}
      <section id="dashboard-workspace" className="space-y-4 scroll-mt-24">
        <div
          role="tablist"
          aria-label="Dashboard project lists"
          className="flex flex-wrap items-center gap-2 border-b border-[#D6E6F2] pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "projects"}
            onClick={() => selectTab("projects")}
            className={cn(
              "rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium transition-colors cursor-pointer",
              tab === "projects"
                ? "bg-[#142D40] text-white"
                : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
            )}
          >
            My Projects ({published.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "drafts"}
            onClick={() => selectTab("drafts")}
            className={cn(
              "rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium transition-colors cursor-pointer",
              tab === "drafts"
                ? "bg-[#248DD4] text-white"
                : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
            )}
          >
            Drafts ({drafts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "saved"}
            onClick={() => selectTab("saved")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium transition-colors cursor-pointer",
              tab === "saved"
                ? "bg-[#142D40] text-white"
                : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
            )}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved Projects ({savedProjects.length})
          </button>
        </div>

        {tab === "saved" ? (
          savedProjects.length === 0 ? (
            <div className="aero-card rounded-[18px] p-12 text-center space-y-3">
              <h2 className="font-display text-[20px] font-bold text-[#142D40]">
                No saved projects yet
              </h2>
              <p className="mx-auto max-w-md font-sans text-[15px] text-[#5C7487]">
                Bookmark projects while exploring The Hub to keep a personal shortlist here.
              </p>
              <Button asChild variant="primary" size="md" className="mt-2">
                <Link href="/discover">Explore Projects</Link>
              </Button>
            </div>
          ) : (
            <div className="aero-card overflow-hidden rounded-[18px] divide-y divide-[#D6E6F2]">
              {savedProjects.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <Link
                        href={`/projects/${item.slug}`}
                        className="truncate font-display text-[17px] font-bold text-[#142D40] hover:text-[#248DD4]"
                      >
                        {item.name}
                      </Link>
                      <span className="font-mono text-[12px] text-[#5C7487]">
                        {item.version}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-sans text-[14px] text-[#5C7487]">
                      {item.tagline || "No tagline"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/projects/${item.slug}`}>
                        View Project
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <button
                      type="button"
                      disabled={removingSavedId === item.id}
                      onClick={() => handleRemoveBookmark(item.id)}
                      aria-label={`Remove ${item.name} from saved projects`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D6E6F2] bg-white px-3 font-sans text-[13px] font-medium text-[#5C7487] hover:bg-[#F5FBFE] hover:text-[#142D40] cursor-pointer"
                    >
                      {removingSavedId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5 fill-current text-[#248DD4]" />
                      )}
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeList.length === 0 ? (
          <div className="aero-card rounded-[18px] p-12 text-center space-y-3">
            <h2 className="font-display text-[22px] font-bold text-[#142D40]">
              {tab === "projects" ? "Nothing published yet." : "No saved drafts"}
            </h2>
            <p className="mx-auto max-w-md font-sans text-[15px] text-[#5C7487]">
              {tab === "projects"
                ? "Your next project deserves a place here."
                : "Unfinished submissions saved during publishing will appear here."}
            </p>
            {tab === "projects" ? (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
                <Button asChild variant="primary" size="md">
                  <Link href="/submit?mode=github">
                    <Github className="h-4 w-4" />
                    Import from GitHub
                  </Link>
                </Button>
                <Button asChild variant="glass" size="md">
                  <Link href="/submit?mode=manual">
                    <Plus className="h-4 w-4 text-[#248DD4]" />
                    Create a Project
                  </Link>
                </Button>
              </div>
            ) : (
              <Button asChild variant="primary" size="md" className="mt-2">
                <Link href="/submit">
                  <Plus className="h-4 w-4" />
                  Start a Draft
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="aero-card overflow-hidden rounded-[18px] divide-y divide-[#D6E6F2]">
            {activeList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="truncate font-display text-[17px] font-bold text-[#142D40]">
                      {item.name}
                    </h3>
                    <span className="font-mono text-[12px] text-[#5C7487]">
                      {item.version} · {item.status}
                    </span>
                    <span className="font-sans text-[12.5px] text-[#607789]">
                      {item.views_count || 0} views · {item.downloads_count || 0} downloads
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
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#D6E6F2] bg-white text-[#9A3A2E] hover:bg-[#FDF0EE] cursor-pointer disabled:opacity-50"
                  >
                    {deletingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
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
