import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Bookmark } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SectionEyebrow } from "@/components/ui/typography";
import {
  getAllCollections,
  getLivePublishedProjects,
  resolveCollectionProjects,
} from "@/lib/projects-service";

export const metadata: Metadata = {
  title: "Collections — The Hub",
  description:
    "Curated software collections highlighting essential developer tools, open-source utilities, local AI apps, and creative software.",
};

export default async function CollectionsPage() {
  const { projects } = await getLivePublishedProjects();
  const collections = getAllCollections();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
          <SectionEyebrow>
            <Bookmark className="h-3.5 w-3.5" />
            Curated Showcases
          </SectionEyebrow>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-[36px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[46px]">
                Editorial collections
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-[16px] text-[#5C7487]">
                Thoughtfully grouped software showcases organized around real workflows, crafts, and open-source ecosystems.
              </p>
            </div>
            <p className="font-sans text-[13px] text-[#607789]">
              {collections.length} curated collections
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {collections.map((collection) => {
              const resolved = resolveCollectionProjects(collection, projects);
              const previews = resolved.slice(0, 3);

              return (
                <article
                  key={collection.slug}
                  className="aero-card group flex flex-col overflow-hidden rounded-[22px]"
                >
                  {/* Screenshot Composition Preview */}
                  <Link
                    href={`/collections/${collection.slug}`}
                    className="grid grid-cols-3 gap-1.5 bg-[#EAF6FC] p-2.5 border-b border-[#D2E8F4]/70"
                  >
                    {previews.map((proj, idx) => (
                      <div
                        key={proj.id}
                        className={
                          idx === 0 && previews.length === 2
                            ? "col-span-2 relative aspect-[16/10] overflow-hidden rounded-[12px] border border-[#D2E8F4] bg-white"
                            : "relative aspect-[16/10] overflow-hidden rounded-[12px] border border-[#D2E8F4] bg-white"
                        }
                      >
                        <Image
                          src={proj.previewImage}
                          alt={`${proj.name} preview`}
                          fill
                          sizes="(max-width: 768px) 33vw, 18vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    ))}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <Link
                          href={`/collections/${collection.slug}`}
                          className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#142D40] group-hover:text-[#248DD4]"
                        >
                          {collection.name}
                        </Link>
                        <span className="font-mono text-[12.5px] font-medium text-[#5C7487] shrink-0">
                          {resolved.length} {resolved.length === 1 ? "project" : "projects"}
                        </span>
                      </div>
                      <p className="mt-2 font-sans text-[15px] leading-relaxed text-[#5C7487]">
                        {collection.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#D6E6F2]">
                      <span className="font-sans text-[13px] text-[#607789]">
                        Curated by{" "}
                        <strong className="font-medium text-[#142D40]">
                          {collection.editor.name}
                        </strong>
                      </span>
                      <Link
                        href={`/collections/${collection.slug}`}
                        className="inline-flex items-center gap-1 font-sans text-[13.5px] font-medium text-[#248DD4] hover:underline"
                      >
                        Open collection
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
