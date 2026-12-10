"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus, Star, CheckCircle2 } from "lucide-react";
import { Project } from "@/types/hub";
import { Button } from "@/components/ui/button";
import { SectionEyebrow } from "@/components/ui/typography";
import { SearchBar } from "@/components/ui/search-bar";
import { ProjectPreview } from "@/components/projects/project-preview";
import { cn, formatCompactNumber } from "@/lib/utils";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  spotlightProjects: Project[];
  onInspectProject: (project: Project) => void;
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  spotlightProjects,
  onInspectProject,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);

  const current = spotlightProjects[activeIndex] ?? spotlightProjects[0];
  const supporting = spotlightProjects
    .map((p, idx) => ({ project: p, idx }))
    .filter(({ idx }) => idx !== activeIndex)
    .slice(0, 2);

  const scrollToDiscover = () => {
    document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden pt-7 pb-14 sm:pt-10 sm:pb-20">
      {/* Subtle atmospheric sky light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[6%] h-80 w-80 rounded-full bg-[#59C7DF]/14 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial Headline, Search & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-6 space-y-6"
          >
            <SectionEyebrow>A home for things people build</SectionEyebrow>

            <div className="space-y-4">
              <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.032em] text-[#142D40] sm:text-[52px] lg:text-[58px]">
                Good software deserves to be{" "}
                <span className="text-[#248DD4]">discovered.</span>
              </h1>
              <p className="max-w-xl font-sans text-[17px] leading-[1.62] text-[#607789] sm:text-[18px]">
                Explore useful tools, independent software, open-source projects,
                and experiments made by people around the world.
              </p>
            </div>

            <div className="max-w-xl">
              <SearchBar
                value={searchQuery}
                onChange={onSearchChange}
                onSubmit={scrollToDiscover}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Button size="lg" variant="primary" onClick={scrollToDiscover}>
                Explore Projects
                <ArrowRight className="h-4.5 w-4.5" />
              </Button>
              <Button asChild size="lg" variant="glass">
                <a href="#community">
                  <Plus className="h-4.5 w-4.5 text-[#248DD4]" />
                  Publish Your Project
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 font-sans text-[14px] text-[#607789]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#71B96A]" />
                Direct GitHub import
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#71B96A]" />
                Release links
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#71B96A]" />
                Independent makers
              </span>
            </div>
          </motion.div>

          {/* Right: Editorial Software Showcase (1 main screenshot + 2 supporting previews) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="space-y-3.5">
              {/* Primary Featured Screenshot Frame */}
              <div className="rounded-[24px] border border-[#D2E8F4] bg-white/90 p-3 shadow-[0_20px_50px_-22px_rgba(20,45,64,0.16)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <button
                      type="button"
                      onClick={() => onInspectProject(current)}
                      className="block w-full text-left cursor-pointer group focus-visible:rounded-2xl"
                    >
                      <ProjectPreview
                        src={current.previewImage}
                        alt={`${current.name} — ${current.tagline}`}
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="aspect-[16/10]"
                      />
                    </button>

                    <div className="mt-3.5 flex items-center justify-between gap-4 px-1">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectProject(current)}
                            className="truncate font-display text-[18px] font-bold tracking-[-0.02em] text-[#142D40] hover:text-[#248DD4] cursor-pointer"
                          >
                            {current.name}
                          </button>
                          <span className="font-sans text-[13px] font-medium text-[#248DD4] shrink-0">
                            {current.categoryLabel}
                          </span>
                        </div>
                        <p className="truncate font-sans text-[14px] text-[#607789]">
                          {current.creator.displayName} · {current.platforms.slice(0, 3).join(" · ")}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {current.githubStars !== undefined && (
                          <span className="hidden sm:inline-flex items-center gap-1 font-sans text-[14px] font-medium text-[#142D40] tabular-nums">
                            <Star className="h-3.5 w-3.5 fill-[#248DD4] text-[#248DD4]" />
                            {formatCompactNumber(current.githubStars)}
                          </span>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onInspectProject(current)}
                        >
                          Inspect
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Two Layered Supporting Software Previews */}
              <div className="grid grid-cols-2 gap-3.5">
                {supporting.map(({ project, idx }) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "group flex items-center gap-3 rounded-2xl border border-[#D2E8F4] bg-white/80 p-2.5 text-left transition-all hover:bg-white hover:border-[#B7DAF0] cursor-pointer"
                    )}
                  >
                    <div className="w-20 sm:w-24 shrink-0">
                      <ProjectPreview
                        src={project.previewImage}
                        alt={`${project.name} preview`}
                        sizes="96px"
                        className="aspect-[16/10] rounded-lg"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[14px] font-bold text-[#142D40] group-hover:text-[#248DD4]">
                        {project.name}
                      </p>
                      <p className="truncate font-sans text-[12px] text-[#607789]">
                        {project.categoryLabel}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
