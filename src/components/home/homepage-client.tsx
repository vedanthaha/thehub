"use client";

import * as React from "react";
import Link from "next/link";
import { Flame, Clock, Sparkles, RotateCcw, ArrowUpRight } from "lucide-react";
import { CATEGORIES, PROJECTS } from "@/data/projects";
import { CategoryItem, CategorySlug, Project } from "@/types/hub";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/home/hero-section";
import { CategoryGrid } from "@/components/home/category-grid";
import { CommunitySection } from "@/components/home/community-section";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectQuickView } from "@/components/projects/project-quick-view";
import { SectionEyebrow, SectionHeading } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HomepageClientProps {
  initialProjects?: Project[];
  categories?: CategoryItem[];
  dataSource?: "supabase" | "demo";
}

export function HomepageClient({
  initialProjects = PROJECTS,
  categories = CATEGORIES,
  dataSource = "demo",
}: HomepageClientProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<CategorySlug | "all">("all");
  const [likedIds, setLikedIds] = React.useState<Set<string>>(() => new Set(["proj-lumen"]));
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(
    () => new Set(["proj-tracekit"])
  );
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);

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

  const spotlightProjects = initialProjects.slice(0, 4);
  const featuredProjects = (
    initialProjects.filter((p) => p.featured).length > 0
      ? initialProjects.filter((p) => p.featured)
      : initialProjects
  ).slice(0, 2);
  const trendingProjects = (
    initialProjects.filter((p) => p.trendingRank !== undefined).length > 0
      ? initialProjects
          .filter((p) => p.trendingRank !== undefined)
          .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99))
      : [...initialProjects].sort((a, b) => b.likes - a.likes)
  ).slice(0, 5);

  const filteredProjects = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialProjects.filter((project) => {
      const matchesCategory =
        activeCategory === "all" || project.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        project.name.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.categoryLabel.toLowerCase().includes(q) ||
        project.creator.displayName.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  const hasActiveFilter = searchQuery.trim().length > 0 || activeCategory !== "all";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <HeroSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          spotlightProjects={spotlightProjects}
          onInspectProject={setSelectedProject}
        />

        {/* Featured Projects — Editorial Showcase */}
        {!hasActiveFilter && (
          <section id="featured" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionEyebrow>
                  <Sparkles className="h-3.5 w-3.5" />
                  Featured Projects
                </SectionEyebrow>
                <SectionHeading className="mt-1.5">
                  Curated highlights this week
                </SectionHeading>
              </div>
              <p className="font-sans text-[13px] text-[#607789]">
                {dataSource === "demo"
                  ? "Sample exhibition data · illustrative listings & placeholder metrics"
                  : "Live published software on The Hub"}
              </p>
            </div>

            <div className="mt-6 divide-y divide-[#D6E6F2] border-t border-b border-[#D6E6F2]">
              {featuredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  variant="featured"
                  reversed={idx % 2 === 1}
                  liked={likedIds.has(project.id)}
                  bookmarked={bookmarkedIds.has(project.id)}
                  onToggleLike={toggleLike}
                  onToggleBookmark={toggleBookmark}
                  onSelect={setSelectedProject}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recently Published / Discovery Grid */}
        <section id="discover" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionEyebrow>
                <Clock className="h-3.5 w-3.5" />
                {hasActiveFilter ? "Filtered Results" : "Recently Published"}
              </SectionEyebrow>
              <SectionHeading className="mt-1.5">
                {hasActiveFilter
                  ? `${filteredProjects.length} ${
                      filteredProjects.length === 1 ? "project" : "projects"
                    } found`
                  : "Fresh from independent makers"}
              </SectionHeading>
            </div>

            {/* Quick category filter tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-[10px] border border-[#D2E8F4] bg-white/65 p-1">
              {(
                [
                  { slug: "all", label: "All" },
                  { slug: "developer-tools", label: "Dev Tools" },
                  { slug: "ai-ml", label: "AI & ML" },
                  { slug: "design-creative", label: "Creative" },
                  { slug: "productivity", label: "Productivity" },
                ] as const
              ).map((pill) => {
                const active = activeCategory === pill.slug;
                return (
                  <button
                    key={pill.slug}
                    type="button"
                    onClick={() => setActiveCategory(pill.slug)}
                    className={cn(
                      "rounded-[7px] px-3 py-1.5 font-sans text-[14px] font-medium transition-colors cursor-pointer",
                      active
                        ? "bg-[#248DD4] text-white shadow-xs"
                        : "text-[#607789] hover:bg-white/80 hover:text-[#142D40]"
                    )}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProjects.length > 0 ? (
            !hasActiveFilter && filteredProjects.length > 4 ? (
              <div className="mt-8 space-y-6">
                {/* Editorial Lead Pair */}
                <div className="grid gap-6 md:grid-cols-2">
                  {filteredProjects.slice(0, 2).map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      variant="editorial"
                      liked={likedIds.has(project.id)}
                      bookmarked={bookmarkedIds.has(project.id)}
                      onToggleLike={toggleLike}
                      onToggleBookmark={toggleBookmark}
                      onSelect={setSelectedProject}
                    />
                  ))}
                </div>
                {/* Supporting Editorial Grid */}
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProjects.slice(2).map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      variant="editorial"
                      liked={likedIds.has(project.id)}
                      bookmarked={bookmarkedIds.has(project.id)}
                      onToggleLike={toggleLike}
                      onToggleBookmark={toggleBookmark}
                      onSelect={setSelectedProject}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="editorial"
                    liked={likedIds.has(project.id)}
                    bookmarked={bookmarkedIds.has(project.id)}
                    onToggleLike={toggleLike}
                    onToggleBookmark={toggleBookmark}
                    onSelect={setSelectedProject}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="aero-glass-soft mt-8 flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
              <p className="font-display text-xl font-bold text-[#142D40]">
                No matching projects yet
              </p>
              <p className="mt-2 max-w-md text-[15px] text-[#607789]">
                Try broadening your search terms or clearing the active category
                filter to explore everything on The Hub.
              </p>
              <Button
                variant="glass"
                size="md"
                className="mt-5"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
              >
                <RotateCcw className="h-4 w-4 text-[#248DD4]" />
                Reset filters
              </Button>
            </div>
          )}
        </section>

        {/* Popular This Week — Product Hunt-inspired Editorial Ranked List + Secondary Column */}
        <section id="popular" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-7">
            <div>
              <SectionEyebrow>
                <Flame className="h-3.5 w-3.5" />
                Popular this week
              </SectionEyebrow>
              <SectionHeading className="mt-1.5">
                Software people are saving right now
              </SectionHeading>
            </div>
            <p className="font-sans text-[13px] text-[#5C7487]">
              Sample exhibition rankings · seeded demo data
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Primary Column: Ranked List */}
            <div className="min-w-0 lg:col-span-8">
              <div className="aero-card overflow-hidden rounded-[18px] divide-y divide-[#D6E6F2]">
                {trendingProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="compact"
                    href={`/projects/${project.slug}`}
                    liked={likedIds.has(project.id)}
                    bookmarked={bookmarkedIds.has(project.id)}
                    onToggleLike={toggleLike}
                    onToggleBookmark={toggleBookmark}
                    onSelect={setSelectedProject}
                  />
                ))}
              </div>
            </div>

            {/* Secondary Column: Explore categories, Recently updated, Featured creators */}
            <aside className="min-w-0 lg:col-span-4 space-y-5">
              {/* Explore categories */}
              <div className="aero-card rounded-[18px] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                    Explore categories
                  </h3>
                  <Link
                    href="/discover"
                    className="font-sans text-[13px] font-medium text-[#248DD4] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-2 font-sans text-[13.5px] text-[#5C7487]">
                  {CATEGORIES.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/discover?category=${cat.slug}`}
                      className="hover:text-[#248DD4] transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Recently updated */}
              <div className="aero-card rounded-[18px] p-5 space-y-3">
                <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                  Recently updated
                </h3>
                <div className="divide-y divide-[#D6E6F2]">
                  {PROJECTS.slice(0, 3).map((proj) => (
                    <Link
                      key={proj.id}
                      href={`/projects/${proj.slug}`}
                      className="group flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-sans text-[14px] font-medium text-[#142D40] group-hover:text-[#248DD4]">
                          {proj.name}
                        </p>
                        <p className="truncate font-mono text-[12px] text-[#5C7487]">
                          {proj.version} · {proj.updatedAt}
                        </p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C7487] group-hover:text-[#248DD4]" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Featured independent creators */}
              <div className="aero-card rounded-[18px] p-5 space-y-3">
                <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                  Featured creators
                </h3>
                <div className="divide-y divide-[#D6E6F2]">
                  {PROJECTS.slice(0, 3).map((proj) => (
                    <Link
                      key={proj.creator.username}
                      href={`/u/${proj.creator.username}`}
                      className="group flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-[12px] font-bold text-white"
                        style={{ backgroundColor: proj.creator.avatarTint }}
                        aria-hidden="true"
                      >
                        {proj.creator.avatarInitials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-sans text-[14px] font-medium text-[#142D40] group-hover:text-[#248DD4]">
                          {proj.creator.displayName}
                        </p>
                        <p className="truncate font-sans text-[12.5px] text-[#5C7487]">
                          {proj.creator.role}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Browse Categories */}
        <CategoryGrid
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* Community Banner */}
        <CommunitySection />
      </main>

      <Footer />

      <ProjectQuickView
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        liked={selectedProject ? likedIds.has(selectedProject.id) : false}
        bookmarked={selectedProject ? bookmarkedIds.has(selectedProject.id) : false}
        onToggleLike={toggleLike}
        onToggleBookmark={toggleBookmark}
      />
    </div>
  );
}
