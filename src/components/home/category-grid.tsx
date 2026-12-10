"use client";

import Image from "next/image";
import { CategoryItem, CategorySlug } from "@/types/hub";
import { SectionEyebrow, SectionHeading } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

interface CategoryGridProps {
  categories: CategoryItem[];
  activeCategory: CategorySlug | "all";
  onSelectCategory: (slug: CategorySlug | "all") => void;
}

export function CategoryGrid({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoryGridProps) {
  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionEyebrow>Browse Categories</SectionEyebrow>
          <SectionHeading className="mt-1.5">
            Explore by craft &amp; discipline
          </SectionHeading>
        </div>
        {activeCategory !== "all" && (
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className="self-start rounded-[8px] border border-[#D2E8F4] bg-white/80 px-3.5 py-1.5 font-sans text-sm font-medium text-[#248DD4] hover:bg-white cursor-pointer"
          >
            Show all categories
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                onSelectCategory(isActive ? "all" : cat.slug);
                document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-pressed={isActive}
              className={cn(
                "group flex min-w-0 flex-col overflow-hidden rounded-[16px] border text-left transition-all cursor-pointer",
                isActive
                  ? "border-[#248DD4] bg-white shadow-[0_14px_30px_-14px_rgba(36,141,212,0.24)]"
                  : "aero-card hover:border-[#BCD7EA]"
              )}
            >
              {/* Primary 4:3 Category Illustration */}
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D2E8F4]/70 bg-[#EAF6FC]">
                <Image
                  src={cat.illustration}
                  alt={`${cat.name} illustration`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              {/* Supporting Category Details */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-[16px] font-bold tracking-[-0.015em] text-[#142D40] group-hover:text-[#248DD4]">
                      {cat.name}
                    </h3>
                    <span className="font-sans text-[13px] font-medium text-[#607789] tabular-nums shrink-0">
                      {cat.count}
                    </span>
                  </div>
                  <p className="mt-1.5 font-sans text-[14px] leading-snug text-[#607789] line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
