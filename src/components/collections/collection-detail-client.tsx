"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Bookmark } from "lucide-react";
import { CategoryItem, CollectionItem, Project } from "@/types/hub";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProjectCard } from "@/components/projects/project-card";
import { SectionEyebrow } from "@/components/ui/typography";

interface CollectionDetailClientProps {
  collection: CollectionItem;
  projects: Project[];
  focusCategories: CategoryItem[];
  relatedCollections: Array<{
    collection: CollectionItem;
    count: number;
  }>;
  dataSource: "supabase" | "demo";
}

export function CollectionDetailClient({
  collection,
  projects,
  focusCategories,
  relatedCollections,
  dataSource,
}: CollectionDetailClientProps) {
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

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Editorial Header */}
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-[#5C7487] hover:text-[#142D40]"
          >
            <ArrowLeft className="h-4 w-4" />
            All collections
          </Link>

          <div className="mt-5 max-w-3xl space-y-4">
            <SectionEyebrow>
              <Bookmark className="h-3.5 w-3.5" />
              Collection · {projects.length}{" "}
              {projects.length === 1 ? "project" : "projects"}
            </SectionEyebrow>
            <h1 className="font-display text-[36px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[48px]">
              {collection.name}
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[#5C7487]">
              {collection.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-sans text-[13.5px] text-[#607789]">
              <span>
                Curated by{" "}
                <strong className="font-medium text-[#142D40]">
                  {collection.editor.name}
                </strong>{" "}
                · {collection.editor.role}
              </span>
              {focusCategories.length > 0 && (
                <span className="flex flex-wrap items-center gap-2">
                  <span>Categories:</span>
                  {focusCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/categories/${cat.slug}`}
                      className="font-medium text-[#248DD4] hover:underline"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </span>
              )}
              <span>
                {dataSource === "demo"
                  ? "Sample exhibition data"
                  : "Live published projects"}
              </span>
            </div>
          </div>
        </section>

        {/* Curated Projects */}
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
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
        </section>

        {/* Related Collections */}
        {relatedCollections.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="border-t border-[#D6E6F2] pt-10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#142D40]">
                  Related collections
                </h2>
                <Link
                  href="/collections"
                  className="font-sans text-[14px] font-medium text-[#248DD4] hover:underline"
                >
                  View all collections →
                </Link>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                {relatedCollections.map(({ collection: rel, count }) => (
                  <Link
                    key={rel.slug}
                    href={`/collections/${rel.slug}`}
                    className="aero-card group rounded-[18px] p-5 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-[17px] font-bold text-[#142D40] group-hover:text-[#248DD4]">
                          {rel.name}
                        </h3>
                        <span className="font-mono text-[12px] text-[#5C7487] shrink-0">
                          {count}
                        </span>
                      </div>
                      <p className="mt-1.5 font-sans text-[14px] text-[#5C7487] line-clamp-2">
                        {rel.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-sans text-[13px] font-medium text-[#248DD4]">
                      Open collection
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
