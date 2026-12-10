"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Flame,
  Clock,
  Sparkles,
  RotateCcw,
  ArrowUpRight,
  Bookmark,
} from "lucide-react";
import { CATEGORIES, PROJECTS } from "@/data/projects";
import { CategoryItem, CollectionItem, Project } from "@/types/hub";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/home/hero-section";
import { CategoryGrid } from "@/components/home/category-grid";
import { CommunitySection } from "@/components/home/community-section";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectQuickView } from "@/components/projects/project-quick-view";
import { SectionEyebrow, SectionHeading } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";

export interface HomepageCollectionSummary {
  collection: CollectionItem;
  projectCount: number;
  previewImages: Array<{ src: string; name: string }>;
}

interface HomepageClientProps {
  initialProjects?: Project[];
  categories?: CategoryItem[];
  collections?: HomepageCollectionSummary[];
  dataSource?: "supabase" | "demo";
}

export function HomepageClient({
  initialProjects = PROJECTS,
  categories = CATEGORIES,
  collections = [],
  dataSource = "demo",
}: HomepageClientProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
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

  // Deduplicate source pool by ID & slug
  const uniqueProjects = React.useMemo(() => {
    const seen = new Set<string>();
    return initialProjects.filter((p) => {
      if (seen.has(p.id) || seen.has(p.slug)) return false;
      seen.add(p.id);
      seen.add(p.slug);
      return true;
    });
  }, [initialProjects]);

  const spotlightProjects = uniqueProjects.slice(0, 4);

  const latestLaunches = React.useMemo(() => {
    return [...uniqueProjects]
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, 5);
  }, [uniqueProjects]);

  const popularProjects = React.useMemo(() => {
    return [...uniqueProjects]
      .sort((a, b) => {
        const scoreA = a.likes + a.bookmarks;
        const scoreB = b.likes + b.bookmarks;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return b.publishedAt.localeCompare(a.publishedAt);
      })
      .slice(0, 5);
  }, [uniqueProjects]);

  const recentlyUpdated = React.useMemo(() => {
    return [...uniqueProjects]
      .filter((p) => Boolean(p.version && p.updatedDate))
      .sort((a, b) => b.updatedDate.localeCompare(a.updatedDate))
      .slice(0, 4);
  }, [uniqueProjects]);

  const featuredCreators = React.useMemo(() => {
    const map = new Map<string, Project["creator"]>();
    for (const p of uniqueProjects) {
      if (!map.has(p.creator.username)) {
        map.set(p.creator.username, p.creator);
      }
      if (map.size >= 4) break;
    }
    return Array.from(map.values());
  }, [uniqueProjects]);

  // Image-led Recent Projects grid — prioritize projects not already in top 3 latest launches
  const editorialGridProjects = React.useMemo(() => {
    const topIds = new Set(latestLaunches.slice(0, 3).map((p) => p.id));
    const remaining = uniqueProjects.filter((p) => !topIds.has(p.id));
    const pool = remaining.length >= 4 ? remaining : uniqueProjects;
    return pool.slice(0, 6);
  }, [uniqueProjects, latestLaunches]);

  const filteredProjects = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return uniqueProjects.filter(
      (project) =>
        project.name.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.categoryLabel.toLowerCase().includes(q) ||
        project.creator.displayName.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q)) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(q))
    );
  }, [searchQuery, uniqueProjects]);

  const hasSearch = searchQuery.trim().length > 0;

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

        {/* Live Search Results (only shown when user types in Hero search) */}
        {hasSearch && (
          <section
            id="discover"
            className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 scroll-mt-24"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionEyebrow>Search Results</SectionEyebrow>
                <SectionHeading className="mt-1.5">
                  {filteredProjects.length}{" "}
                  {filteredProjects.length === 1 ? "project" : "projects"} matching &ldquo;{searchQuery.trim()}&rdquo;
                </SectionHeading>
              </div>
              <Button
                variant="glass"
                size="sm"
                onClick={() => setSearchQuery("")}
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#248DD4]" />
                Clear search
              </Button>
            </div>

            {filteredProjects.length > 0 ? (
              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="editorial"
                    href={`/projects/${project.slug}`}
                    liked={likedIds.has(project.id)}
                    bookmarked={bookmarkedIds.has(project.id)}
                    onToggleLike={toggleLike}
                    onToggleBookmark={toggleBookmark}
                    onSelect={setSelectedProject}
                  />
                ))}
              </div>
            ) : (
              <div className="aero-card mt-6 rounded-[20px] p-12 text-center space-y-3">
                <p className="font-display text-xl font-bold text-[#142D40]">
                  No matching projects found
                </p>
                <p className="mx-auto max-w-md font-sans text-[15px] text-[#5C7487]">
                  Try another keyword or browse the full catalog in Discover.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <Button variant="glass" size="sm" onClick={() => setSearchQuery("")}>
                    Clear search
                  </Button>
                  <Button asChild variant="primary" size="sm">
                    <Link href="/discover">Open Discover</Link>
                  </Button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Main Discovery Feed + Secondary Sidebar */}
        <section
          id="discover"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 scroll-mt-24"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Primary Feed Column (8 cols) */}
            <div className="min-w-0 lg:col-span-8 space-y-12">
              {/* Latest Launches */}
              <div id="latest" className="scroll-mt-24">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-5">
                  <div>
                    <SectionEyebrow>
                      <Clock className="h-3.5 w-3.5" />
                      Latest launches
                    </SectionEyebrow>
                    <SectionHeading className="mt-1.5">
                      Recently published software
                    </SectionHeading>
                  </div>
                  <Link
                    href="/latest"
                    className="inline-flex items-center gap-1 font-sans text-[14px] font-medium text-[#248DD4] hover:underline shrink-0"
                  >
                    View all launches
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="aero-card overflow-hidden rounded-[20px] divide-y divide-[#D6E6F2]">
                  {latestLaunches.map((project) => (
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

              {/* Popular This Week */}
              <div id="popular" className="scroll-mt-24">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-5">
                  <div>
                    <SectionEyebrow>
                      <Flame className="h-3.5 w-3.5" />
                      Popular this week
                    </SectionEyebrow>
                    <SectionHeading className="mt-1.5">
                      Software people are saving
                    </SectionHeading>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-sans text-[12.5px] text-[#607789]">
                      {dataSource === "demo"
                        ? "Seeded demo rankings"
                        : "Community likes & bookmarks"}
                    </span>
                    <Link
                      href="/popular"
                      className="inline-flex items-center gap-1 font-sans text-[14px] font-medium text-[#248DD4] hover:underline"
                    >
                      View all
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="aero-card overflow-hidden rounded-[20px] divide-y divide-[#D6E6F2]">
                  {popularProjects.map((project, idx) => (
                    <ProjectCard
                      key={project.id}
                      project={{ ...project, trendingRank: idx + 1 }}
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
            </div>

            {/* Secondary Sidebar Column (4 cols) */}
            <aside className="min-w-0 lg:col-span-4 space-y-6">
              {/* Recently Updated Releases */}
              <div className="aero-card rounded-[18px] p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                    Recently updated
                  </h3>
                  <Link
                    href="/discover?sort=recently_updated"
                    className="font-sans text-[13px] font-medium text-[#248DD4] hover:underline"
                  >
                    Browse
                  </Link>
                </div>
                <div className="divide-y divide-[#D6E6F2]">
                  {recentlyUpdated.map((proj) => (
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
                          {proj.version} · {proj.updatedDate}
                        </p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C7487] group-hover:text-[#248DD4]" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Explore Categories */}
              <div className="aero-card rounded-[18px] p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                    Explore categories
                  </h3>
                  <Link
                    href="/categories"
                    className="font-sans text-[13px] font-medium text-[#248DD4] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {categories.slice(0, 6).map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/categories/${cat.slug}`}
                      className="group flex items-center justify-between rounded-[10px] px-2.5 py-1.5 text-[14px] text-[#5C7487] transition-colors hover:bg-[#EAF6FC]/70 hover:text-[#142D40]"
                    >
                      <span className="font-medium group-hover:text-[#248DD4]">
                        {cat.name}
                      </span>
                      <span className="font-mono text-[12px] text-[#607789]">
                        {cat.count}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Featured Collections */}
              {collections.length > 0 && (
                <div className="aero-card rounded-[18px] p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                      Curated collections
                    </h3>
                    <Link
                      href="/collections"
                      className="font-sans text-[13px] font-medium text-[#248DD4] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="divide-y divide-[#D6E6F2]">
                    {collections.slice(0, 4).map((item) => (
                      <Link
                        key={item.collection.slug}
                        href={`/collections/${item.collection.slug}`}
                        className="group flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-sans text-[14px] font-medium text-[#142D40] group-hover:text-[#248DD4]">
                            {item.collection.name}
                          </p>
                          <p className="font-sans text-[12.5px] text-[#607789]">
                            {item.projectCount}{" "}
                            {item.projectCount === 1 ? "project" : "projects"}
                          </p>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5C7487] group-hover:text-[#248DD4]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Independent Creators */}
              <div className="aero-card rounded-[18px] p-5 space-y-3.5">
                <h3 className="font-display text-[16px] font-bold text-[#142D40]">
                  Independent creators
                </h3>
                <div className="divide-y divide-[#D6E6F2]">
                  {featuredCreators.map((creator) => (
                    <Link
                      key={creator.username}
                      href={`/u/${creator.username}`}
                      className="group flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-[12px] font-bold text-white"
                        style={{ backgroundColor: creator.avatarTint }}
                        aria-hidden="true"
                      >
                        {creator.avatarInitials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-sans text-[14px] font-medium text-[#142D40] group-hover:text-[#248DD4]">
                          {creator.displayName}
                        </p>
                        <p className="truncate font-sans text-[12.5px] text-[#5C7487]">
                          {creator.role}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Featured Collections Showcase */}
        {collections.length > 0 && (
          <section
            id="collections"
            className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 scroll-mt-24"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionEyebrow>
                  <Bookmark className="h-3.5 w-3.5" />
                  Collections
                </SectionEyebrow>
                <SectionHeading className="mt-1.5">
                  Curated software showcases
                </SectionHeading>
              </div>
              <Link
                href="/collections"
                className="inline-flex items-center gap-1 self-start font-sans text-[14.5px] font-medium text-[#248DD4] hover:underline"
              >
                View all collections
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {collections.slice(0, 4).map(({ collection, projectCount, previewImages }) => (
                <Link
                  key={collection.slug}
                  href={`/collections/${collection.slug}`}
                  className="aero-card group flex flex-col overflow-hidden rounded-[18px]"
                >
                  <div className="grid grid-cols-3 gap-1 bg-[#EAF6FC] p-2 border-b border-[#D2E8F4]/70">
                    {previewImages.map((img) => (
                      <div
                        key={img.name}
                        className="relative aspect-[4/3] overflow-hidden rounded-[8px] border border-[#D2E8F4] bg-white"
                      >
                        <Image
                          src={img.src}
                          alt={img.name}
                          fill
                          loading="lazy"
                          sizes="(max-width: 768px) 33vw, 10vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-[17px] font-bold tracking-[-0.015em] text-[#142D40] group-hover:text-[#248DD4]">
                        {collection.name}
                      </h3>
                      <p className="mt-1.5 font-sans text-[13.5px] leading-snug text-[#5C7487] line-clamp-2">
                        {collection.description}
                      </p>
                    </div>
                    <p className="mt-3 font-mono text-[12px] text-[#607789]">
                      {projectCount} {projectCount === 1 ? "project" : "projects"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recent Projects — Image-led Editorial Grid */}
        <section
          id="recent-projects"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 scroll-mt-24"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <SectionEyebrow>
                <Sparkles className="h-3.5 w-3.5" />
                Recent Projects
              </SectionEyebrow>
              <SectionHeading className="mt-1.5">
                Visual showcase from the catalog
              </SectionHeading>
            </div>
            <Link
              href="/discover"
              className="inline-flex items-center gap-1 self-start font-sans text-[14.5px] font-medium text-[#248DD4] hover:underline"
            >
              Explore full catalog
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {editorialGridProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                variant="editorial"
                href={`/projects/${project.slug}`}
                liked={likedIds.has(project.id)}
                bookmarked={bookmarkedIds.has(project.id)}
                onToggleLike={toggleLike}
                onToggleBookmark={toggleBookmark}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </section>

        {/* Browse Categories */}
        <CategoryGrid categories={categories} />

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
