"use client";

import * as React from "react";
import Link from "next/link";
import { Flame, Clock, ArrowUpRight, Plus } from "lucide-react";
import { Project } from "@/types/hub";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProjectCard } from "@/components/projects/project-card";
import { SectionEyebrow } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";

interface RankedFeedClientProps {
  mode: "popular" | "latest";
  projects: Project[];
  dataSource: "supabase" | "demo";
}

export function RankedFeedClient({
  mode,
  projects,
  dataSource,
}: RankedFeedClientProps) {
  const [likedIds, setLikedIds] = React.useState<Set<string>>(() => new Set());
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(() => new Set());

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isPopular = mode === "popular";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
          <SectionEyebrow>
            {isPopular ? (
              <>
                <Flame className="h-3.5 w-3.5" />
                Popular this week
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" />
                Latest launches
              </>
            )}
          </SectionEyebrow>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-[36px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[46px]">
                {isPopular
                  ? "Software people are saving"
                  : "Fresh launches on The Hub"}
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-[16px] text-[#5C7487]">
                {isPopular
                  ? "Ranked by community likes and bookmarks on The Hub. GitHub stars are shown separately as repository context."
                  : "Ordered chronologically by publication date from independent makers and open-source maintainers."}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Button asChild variant="glass" size="sm">
                <Link href={isPopular ? "/latest" : "/popular"}>
                  {isPopular ? "View Latest" : "View Popular"}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button asChild variant="primary" size="sm">
                <Link href="/submit">
                  <Plus className="h-4 w-4" />
                  Submit
                </Link>
              </Button>
            </div>
          </div>

          <p className="mt-4 font-sans text-[13px] text-[#607789]">
            {dataSource === "demo"
              ? "Sample exhibition rankings · seeded demo data"
              : "Live community rankings from published projects"}
          </p>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="aero-card overflow-hidden rounded-[20px] divide-y divide-[#D6E6F2]">
            {projects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={isPopular ? { ...project, trendingRank: idx + 1 } : project}
                variant="compact"
                href={`/projects/${project.slug}`}
                liked={likedIds.has(project.id)}
                bookmarked={bookmarkedIds.has(project.id)}
                onToggleLike={toggleLike}
                onToggleBookmark={toggleBookmark}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
