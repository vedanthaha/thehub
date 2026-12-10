import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Globe, Github, ArrowUpRight } from "lucide-react";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { getAllProjects, getLiveProjectsByCreator } from "@/lib/projects-service";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProjectCard } from "@/components/projects/project-card";

interface ResolvedCreatorProfile {
  username: string;
  displayName: string;
  bio: string;
  avatarInitials: string;
  avatarTint: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  websiteUrl?: string | null;
  githubUrl?: string | null;
  isDemo: boolean;
}

async function resolveCreator(username: string): Promise<ResolvedCreatorProfile | null> {
  const normalized = username.toLowerCase();

  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("username", normalized)
        .maybeSingle();

      if (profile) {
        return {
          username: profile.username,
          displayName: profile.display_name || profile.username,
          bio: profile.bio || "",
          avatarInitials: (profile.display_name || profile.username).slice(0, 2).toUpperCase(),
          avatarTint: "#248DD4",
          avatarUrl: profile.avatar_url,
          coverUrl: profile.cover_image_url,
          websiteUrl: profile.website_url,
          githubUrl: profile.github_url,
          isDemo: false,
        };
      }
    } catch {
      // Fall back to demo creator lookup
    }
  }

  const demoMatch = getAllProjects().find(
    (p) => p.creator.username.toLowerCase() === normalized
  );
  if (!demoMatch) return null;

  return {
    username: demoMatch.creator.username,
    displayName: demoMatch.creator.displayName,
    bio: demoMatch.creator.bio ?? demoMatch.creator.role,
    avatarInitials: demoMatch.creator.avatarInitials,
    avatarTint: demoMatch.creator.avatarTint,
    isDemo: true,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await resolveCreator(username);
  if (!profile) return { title: "Creator Not Found — The Hub" };

  return {
    title: `${profile.displayName} (@${profile.username}) — The Hub`,
    description: profile.bio || `Explore software built by ${profile.displayName} on The Hub.`,
  };
}

export default async function CreatorProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await resolveCreator(username);

  if (!profile) {
    notFound();
  }

  const creatorProjects = await getLiveProjectsByCreator(profile.username);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <section className="aero-card overflow-hidden rounded-[22px]">
          <div className="h-32 sm:h-44 w-full bg-gradient-to-r from-[#DDF1FB] via-[#EAF6FC] to-[#CFEBFB] border-b border-[#D6E6F2]" />

          <div className="px-6 pb-7 sm:px-8">
            <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <span
                  className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white font-display text-2xl font-bold text-white shadow-md"
                  style={{ backgroundColor: profile.avatarTint }}
                  aria-hidden="true"
                >
                  {profile.avatarInitials}
                </span>
                <div className="pb-1">
                  <h1 className="font-display text-[26px] font-bold tracking-[-0.02em] text-[#142D40]">
                    {profile.displayName}
                  </h1>
                  <p className="font-mono text-[13.5px] text-[#5C7487]">
                    @{profile.username}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {profile.websiteUrl && (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D6E6F2] bg-white px-3 font-sans text-[13.5px] font-medium text-[#142D40] hover:bg-[#F5FBFE]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#248DD4]" />
                    Website
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#5C7487]" />
                  </a>
                )}
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D6E6F2] bg-white px-3 font-sans text-[13.5px] font-medium text-[#142D40] hover:bg-[#F5FBFE]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                )}
                {profile.isDemo && (
                  <span className="font-sans text-[13px] text-[#5C7487]">
                    Sample creator profile
                  </span>
                )}
              </div>
            </div>

            {profile.bio && (
              <p className="mt-5 max-w-2xl font-sans text-[16px] leading-relaxed text-[#455E72]">
                {profile.bio}
              </p>
            )}
          </div>
        </section>

        {/* Published Projects */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[24px] font-bold tracking-[-0.02em] text-[#142D40]">
              Published projects ({creatorProjects.length})
            </h2>
            <Link
              href="/discover"
              className="font-sans text-[14px] font-medium text-[#248DD4] hover:underline"
            >
              Browse all →
            </Link>
          </div>

          {creatorProjects.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {creatorProjects.map((proj) => (
                <ProjectCard
                  key={proj.id}
                  project={proj}
                  variant="editorial"
                  href={`/projects/${proj.slug}`}
                  showGithubLink
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 aero-card rounded-[18px] p-10 text-center">
              <p className="font-sans text-[15px] text-[#5C7487]">
                No published projects yet.
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
