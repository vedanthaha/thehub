"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CategoryItem } from "@/types/hub";
import { SectionEyebrow, SectionHeading } from "@/components/ui/typography";

interface CategoryGridProps {
  categories: CategoryItem[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionEyebrow>Browse Categories</SectionEyebrow>
          <SectionHeading className="mt-1.5">
            Explore by craft &amp; discipline
          </SectionHeading>
        </div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1 self-start font-sans text-[14.5px] font-medium text-[#248DD4] hover:underline"
        >
          View all categories
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="aero-card group flex min-w-0 flex-col overflow-hidden rounded-[16px] text-left transition-all hover:border-[#BCD7EA]"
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
          </Link>
        ))}
      </div>
    </section>
  );
}
