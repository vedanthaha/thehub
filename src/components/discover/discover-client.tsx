"use client";

import * as React from "react";
import { RotateCcw, SlidersHorizontal, ArrowDown } from "lucide-react";
import {
  CategoryItem,
  CategorySlug,
  Platform,
  PricingModel,
  Project,
  ProjectType,
} from "@/types/hub";
import {
  filterAndSortProjects,
  SortOption,
} from "@/lib/projects-filter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SearchBar } from "@/components/ui/search-bar";
import { BodyText, SectionEyebrow } from "@/components/ui/typography";
import { ProjectCard } from "@/components/projects/project-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLATFORMS: Platform[] = [
  "macOS",
  "Windows",
  "Linux",
  "Web",
  "CLI",
  "Extension",
];

const PRICING_MODELS: PricingModel[] = [
  "Open Source",
  "Free",
  "Freemium",
  "Paid",
  "Experimental",
];

const PROJECT_TYPES: ProjectType[] = [
  "Desktop App",
  "Web App",
  "CLI Utility",
  "AI & Agent",
  "Automation",
  "Game",
];

const PAGE_SIZE = 6;

interface DiscoverClientProps {
  initialProjects: Project[];
  categories: CategoryItem[];
  licenses: string[];
  initialCategory?: CategorySlug | "all";
  initialQuery?: string;
}

export function DiscoverClient({
  initialProjects,
  categories,
  licenses,
  initialCategory = "all",
  initialQuery = "",
}: DiscoverClientProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [category, setCategory] = React.useState<CategorySlug | "all">(initialCategory);
  const [platform, setPlatform] = React.useState<Platform | "all">("all");
  const [pricing, setPricing] = React.useState<PricingModel | "all">("all");
  const [license, setLicense] = React.useState<string | "all">("all");
  const [projectType, setProjectType] = React.useState<ProjectType | "all">("all");
  const [sort, setSort] = React.useState<SortOption>("recently_published");
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [likedIds, setLikedIds] = React.useState<Set<string>>(() => new Set(["proj-lumen"]));
  const [bookmarkedIds, setBookmarkedIds] = React.useState<Set<string>>(
    () => new Set(["proj-tracekit"])
  );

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

  const filtered = React.useMemo(() => {
    return filterAndSortProjects(
      {
        query,
        category,
        platform,
        pricing,
        license,
        projectType,
        sort,
      },
      initialProjects
    );
  }, [query, category, platform, pricing, license, projectType, sort, initialProjects]);

  // Reset pagination when filters change
  React.useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, category, platform, pricing, license, projectType, sort]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    category !== "all" ||
    platform !== "all" ||
    pricing !== "all" ||
    license !== "all" ||
    projectType !== "all";

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setPlatform("all");
    setPricing("all");
    setLicense("all");
    setProjectType("all");
    setSort("recently_published");
  };

  const visibleProjects = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const isUnfilteredLeadLayout = !hasActiveFilters && sort === "recently_published" && visibleProjects.length > 4;

  const focusSearch = () => {
    const el = document.getElementById("discover-search");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => el.focus(), 200);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onFocusSearch={focusSearch} />

      <main className="flex-1">
        {/* Editorial Header */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <SectionEyebrow>Software Directory</SectionEyebrow>
            <h1 className="font-display text-[38px] leading-[1.06] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[50px]">
              Explore what&apos;s being built.
            </h1>
            <BodyText className="max-w-2xl">
              Discover independent software, useful tools, creative experiments,
              and open-source projects.
            </BodyText>
          </div>

          <div className="mt-7 max-w-2xl">
            <SearchBar
              id="discover-search"
              value={query}
              onChange={setQuery}
              placeholder="Search by project name, creator, tags, or technologies..."
            />
          </div>
        </section>

        {/* Category & Facet Controls */}
        <section
          aria-label="Discovery filters"
          className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"
        >
          {/* Category Tabs — wrap cleanly without native horizontal scrollbar */}
          <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-[#D6E6F2]">
            <button
              type="button"
              onClick={() => setCategory("all")}
              aria-pressed={category === "all"}
              className={cn(
                "shrink-0 rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium transition-colors cursor-pointer",
                category === "all"
                  ? "bg-[#142D40] text-white"
                  : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
              )}
            >
              All ({initialProjects.length})
            </button>
            {categories.map((cat) => {
              const active = category === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setCategory(active ? "all" : cat.slug)}
                  aria-pressed={active}
                  className={cn(
                    "shrink-0 rounded-[8px] px-3.5 py-1.5 font-sans text-[14px] font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-[#248DD4] text-white"
                      : "text-[#5C7487] hover:bg-white/80 hover:text-[#142D40]"
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Secondary Filters + Sort */}
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-[#5C7487] mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#248DD4]" />
                Filter:
              </span>

              <label className="sr-only" htmlFor="filter-platform">
                Platform
              </label>
              <select
                id="filter-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform | "all")}
                className="h-9 rounded-[8px] border border-[#D6E6F2] bg-white/90 px-3 font-sans text-[13.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none cursor-pointer"
              >
                <option value="all">All Platforms</option>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="filter-pricing">
                Pricing
              </label>
              <select
                id="filter-pricing"
                value={pricing}
                onChange={(e) => setPricing(e.target.value as PricingModel | "all")}
                className="h-9 rounded-[8px] border border-[#D6E6F2] bg-white/90 px-3 font-sans text-[13.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none cursor-pointer"
              >
                <option value="all">All Pricing</option>
                {PRICING_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="filter-license">
                License
              </label>
              <select
                id="filter-license"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="h-9 rounded-[8px] border border-[#D6E6F2] bg-white/90 px-3 font-sans text-[13.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none cursor-pointer"
              >
                <option value="all">All Licenses</option>
                {licenses.map((lic) => (
                  <option key={lic} value={lic}>
                    {lic}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="filter-type">
                Project Type
              </label>
              <select
                id="filter-type"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType | "all")}
                className="h-9 rounded-[8px] border border-[#D6E6F2] bg-white/90 px-3 font-sans text-[13.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none cursor-pointer"
              >
                <option value="all">All Types</option>
                {PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D6E6F2] bg-white px-3 font-sans text-[13.5px] font-medium text-[#248DD4] hover:bg-[#F5FBFE] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear filters
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 lg:justify-end">
              <p className="font-sans text-[14px] text-[#5C7487] tabular-nums">
                Showing {visibleProjects.length} of {filtered.length}{" "}
                {filtered.length === 1 ? "project" : "projects"}
              </p>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-projects"
                  className="font-sans text-[13.5px] text-[#5C7487]"
                >
                  Sort:
                </label>
                <select
                  id="sort-projects"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="h-9 rounded-[8px] border border-[#D6E6F2] bg-white/90 px-3 font-sans text-[13.5px] font-medium text-[#142D40] focus:border-[#248DD4] focus:outline-none cursor-pointer"
                >
                  <option value="recently_published">Recently published</option>
                  <option value="recently_updated">Recently updated</option>
                  <option value="most_liked">Most liked</option>
                  <option value="most_stars">Most GitHub stars</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Catalogue Display */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <p className="mb-5 font-sans text-[13px] text-[#5C7487]">
            Sample exhibition catalogue · demo listings and placeholder metrics shown prior to backend connection.
          </p>

          {initialProjects.length === 0 ? (
            <div className="aero-card rounded-[20px] px-6 py-16 text-center">
              <h2 className="font-display text-xl font-bold text-[#142D40]">
                No projects published yet
              </h2>
              <p className="mt-2 font-sans text-[15px] text-[#5C7487]">
                Check back soon as makers publish new tools and experiments.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="aero-card flex flex-col items-center justify-center rounded-[20px] px-6 py-16 text-center">
              <h2 className="font-display text-xl font-bold text-[#142D40]">
                No projects match your filters
              </h2>
              <p className="mt-2 max-w-md font-sans text-[15px] text-[#5C7487]">
                Try adjusting your search query or clearing one of the active
                category, platform, or license filters.
              </p>
              <Button
                variant="glass"
                size="md"
                className="mt-5"
                onClick={clearFilters}
              >
                <RotateCcw className="h-4 w-4 text-[#248DD4]" />
                Clear all filters
              </Button>
            </div>
          ) : isUnfilteredLeadLayout ? (
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {visibleProjects.slice(0, 2).map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="editorial"
                    href={`/projects/${project.slug}`}
                    showGithubLink
                    liked={likedIds.has(project.id)}
                    bookmarked={bookmarkedIds.has(project.id)}
                    onToggleLike={toggleLike}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {visibleProjects.slice(2).map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="editorial"
                    href={`/projects/${project.slug}`}
                    showGithubLink
                    liked={likedIds.has(project.id)}
                    bookmarked={bookmarkedIds.has(project.id)}
                    onToggleLike={toggleLike}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  variant="editorial"
                  href={`/projects/${project.slug}`}
                  showGithubLink
                  liked={likedIds.has(project.id)}
                  bookmarked={bookmarkedIds.has(project.id)}
                  onToggleLike={toggleLike}
                  onToggleBookmark={toggleBookmark}
                />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="mt-10 flex justify-center">
              <Button
                variant="glass"
                size="lg"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Load more projects ({filtered.length - visibleCount} remaining)
                <ArrowDown className="h-4 w-4 text-[#248DD4]" />
              </Button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
