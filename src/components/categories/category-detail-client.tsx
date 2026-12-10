"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, RotateCcw, SlidersHorizontal, Plus } from "lucide-react";
import {
  CategoryItem,
  Platform,
  PricingModel,
  Project,
} from "@/types/hub";
import { filterAndSortProjects, SortOption } from "@/lib/projects-filter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SearchBar } from "@/components/ui/search-bar";
import { SectionEyebrow } from "@/components/ui/typography";
import { ProjectCard } from "@/components/projects/project-card";
import { Button } from "@/components/ui/button";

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

interface CategoryDetailClientProps {
  category: CategoryItem;
  initialProjects: Project[];
  dataSource: "supabase" | "demo";
}

export function CategoryDetailClient({
  category,
  initialProjects,
  dataSource,
}: CategoryDetailClientProps) {
  const [query, setQuery] = React.useState("");
  const [platform, setPlatform] = React.useState<Platform | "all">("all");
  const [pricing, setPricing] = React.useState<PricingModel | "all">("all");
  const [sort, setSort] = React.useState<SortOption>("recently_published");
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

  const filtered = React.useMemo(() => {
    return filterAndSortProjects(
      {
        query,
        category: category.slug,
        platform,
        pricing,
        sort,
      },
      initialProjects
    );
  }, [query, category.slug, platform, pricing, sort, initialProjects]);

  const hasFilters = query.trim().length > 0 || platform !== "all" || pricing !== "all";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Category Header */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-[#5C7487] hover:text-[#142D40]"
          >
            <ArrowLeft className="h-4 w-4" />
            All categories
          </Link>

          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-4">
              <SectionEyebrow>
                Category · {initialProjects.length}{" "}
                {initialProjects.length === 1 ? "project" : "projects"}
              </SectionEyebrow>
              <h1 className="font-display text-[36px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[46px]">
                {category.name}
              </h1>
              <p className="max-w-2xl font-sans text-[16.5px] leading-relaxed text-[#5C7487]">
                {category.description}
              </p>

              <div className="max-w-xl pt-1">
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  placeholder={`Search in ${category.name}...`}
                />
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-[#D2E8F4] bg-[#EAF6FC] shadow-sm">
                <Image
                  src={category.illustration}
                  alt={`${category.name} illustration`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 border-y border-[#D6E6F2] py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-[#5C7487] mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#248DD4]" />
                Filter:
              </span>

              <select
                aria-label="Filter by platform"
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

              <select
                aria-label="Filter by pricing"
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

              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPlatform("all");
                    setPricing("all");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 font-sans text-[13px] font-medium text-[#248DD4] hover:bg-white/80 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-sans text-[13px] text-[#5C7487]">
                {dataSource === "demo" ? "Sample catalog" : "Live catalog"}
              </span>
              <select
                aria-label="Sort projects"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="h-9 rounded-[8px] border border-[#D6E6F2] bg-white/90 px-3 font-sans text-[13.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none cursor-pointer"
              >
                <option value="recently_published">Recently published</option>
                <option value="most_liked">Popular (Most liked)</option>
                <option value="recently_updated">Recently updated</option>
                <option value="most_stars">Most GitHub stars</option>
              </select>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          {filtered.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  variant="editorial"
                  href={`/projects/${project.slug}`}
                  liked={likedIds.has(project.id)}
                  bookmarked={bookmarkedIds.has(project.id)}
                  onToggleLike={toggleLike}
                  onToggleBookmark={toggleBookmark}
                />
              ))}
            </div>
          ) : (
            <div className="aero-card rounded-[20px] p-12 text-center space-y-3">
              <h2 className="font-display text-[20px] font-bold text-[#142D40]">
                {hasFilters
                  ? `No matching ${category.name} projects`
                  : `No published ${category.name} projects yet`}
              </h2>
              <p className="mx-auto max-w-md font-sans text-[15px] text-[#5C7487]">
                {hasFilters
                  ? "Try clearing your search or filters to see everything in this category."
                  : "Be the first maker to publish software in this category."}
              </p>
              <div className="pt-2">
                {hasFilters ? (
                  <Button
                    variant="glass"
                    size="md"
                    onClick={() => {
                      setQuery("");
                      setPlatform("all");
                      setPricing("all");
                    }}
                  >
                    <RotateCcw className="h-4 w-4 text-[#248DD4]" />
                    Reset filters
                  </Button>
                ) : (
                  <Button asChild variant="primary" size="md">
                    <Link href="/submit">
                      <Plus className="h-4 w-4" />
                      Submit a Project
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
