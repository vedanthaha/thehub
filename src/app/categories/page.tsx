import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Layers } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SectionEyebrow } from "@/components/ui/typography";
import {
  getCategoriesWithRealCounts,
  getLivePublishedProjects,
} from "@/lib/projects-service";

export const metadata: Metadata = {
  title: "Categories — The Hub",
  description:
    "Browse independent software on The Hub by craft, discipline, and platform.",
};

export default async function CategoriesPage() {
  const { projects, source } = await getLivePublishedProjects();
  const categories = getCategoriesWithRealCounts(projects);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
          <SectionEyebrow>
            <Layers className="h-3.5 w-3.5" />
            Directory
          </SectionEyebrow>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-[36px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[46px]">
                Browse by category
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-[16px] text-[#5C7487]">
                Explore software organized by craft, runtime, and discipline.
              </p>
            </div>
            <p className="font-sans text-[13px] text-[#607789]">
              {source === "demo"
                ? "Counts reflect sample exhibition catalog"
                : `${projects.length} published projects`}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const catProjects = projects
                .filter((p) => p.category === cat.slug)
                .slice(0, 2);

              return (
                <article
                  key={cat.slug}
                  className="aero-card group flex flex-col overflow-hidden rounded-[20px]"
                >
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#D2E8F4]/70 bg-[#EAF6FC]"
                  >
                    <Image
                      src={cat.illustration}
                      alt={`${cat.name} illustration`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <Link
                          href={`/categories/${cat.slug}`}
                          className="font-display text-[20px] font-bold tracking-[-0.02em] text-[#142D40] group-hover:text-[#248DD4]"
                        >
                          {cat.name}
                        </Link>
                        <span className="font-mono text-[12.5px] font-medium text-[#5C7487] tabular-nums shrink-0">
                          {cat.count} {cat.count === 1 ? "project" : "projects"}
                        </span>
                      </div>
                      <p className="mt-1.5 font-sans text-[14.5px] leading-relaxed text-[#5C7487]">
                        {cat.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#D6E6F2] flex items-center justify-between gap-3">
                      {catProjects.length > 0 ? (
                        <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#5C7487]">
                          <span className="text-[#607789]">Includes:</span>
                          {catProjects.map((proj, idx) => (
                            <span key={proj.id} className="truncate">
                              <Link
                                href={`/projects/${proj.slug}`}
                                className="font-medium text-[#142D40] hover:text-[#248DD4]"
                              >
                                {proj.name}
                              </Link>
                              {idx < catProjects.length - 1 ? "," : ""}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="font-sans text-[13px] text-[#607789]">
                          Open for submissions
                        </span>
                      )}

                      <Link
                        href={`/categories/${cat.slug}`}
                        className="inline-flex shrink-0 items-center gap-1 font-sans text-[13.5px] font-medium text-[#248DD4] hover:underline"
                      >
                        Explore
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
