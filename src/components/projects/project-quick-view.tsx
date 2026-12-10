"use client";

import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { X, ExternalLink, Github, Heart, Bookmark, Monitor, ArrowRight } from "lucide-react";
import { Project } from "@/types/hub";
import { MetaRow } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { ProjectPreview } from "@/components/projects/project-preview";
import { formatCompactNumber } from "@/lib/utils";

interface ProjectQuickViewProps {
  project: Project | null;
  onClose: () => void;
  liked: boolean;
  bookmarked: boolean;
  onToggleLike: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export function ProjectQuickView({
  project,
  onClose,
  liked,
  bookmarked,
  onToggleLike,
  onToggleBookmark,
}: ProjectQuickViewProps) {
  return (
    <Dialog.Root open={!!project} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#142D40]/25 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl aero-glass p-6 shadow-2xl focus:outline-none">
          {project && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-sans text-[13px] font-medium text-[#5C7487]">
                    <span className="text-[#248DD4]">{project.categoryLabel}</span>
                    <span>·</span>
                    <span>{project.pricing}</span>
                    {project.license && (
                      <>
                        <span>·</span>
                        <span>{project.license}</span>
                      </>
                    )}
                    {project.isDemo && (
                      <>
                        <span>·</span>
                        <span>Demo Showcase</span>
                      </>
                    )}
                  </div>
                  <Dialog.Title className="mt-2.5 font-display text-2xl font-bold tracking-[-0.025em] text-[#142D40]">
                    {project.name}
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 font-sans text-[14px] text-[#607789]">
                    by {project.creator.displayName} (@{project.creator.username}) · {project.version} · Updated {project.updatedAt}
                  </Dialog.Description>
                </div>

                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#D2E8F4] bg-white/85 text-[#142D40] hover:bg-white cursor-pointer"
                    aria-label="Close project preview"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Dialog.Close>
              </div>

              <ProjectPreview
                src={project.previewImage}
                alt={`${project.name} — ${project.tagline}`}
                sizes="(max-width: 768px) 100vw, 640px"
                className="aspect-[16/9]"
              />

              <p className="font-sans text-[16px] leading-[1.62] text-[#142D40]/90">
                {project.description}
              </p>

              <MetaRow
                items={[
                  <span key="plat" className="inline-flex items-center gap-1.5 font-medium text-[#142D40]">
                    <Monitor className="h-4 w-4 text-[#248DD4]" aria-hidden="true" />
                    {project.platforms.join(" · ")}
                  </span>,
                  ...project.tags.map((tag) => (
                    <span key={tag} className="text-[#607789]">
                      #{tag}
                    </span>
                  )),
                ]}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D2E8F4] pt-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant={liked ? "primary" : "outline"}
                    size="sm"
                    onClick={() => onToggleLike(project.id)}
                  >
                    <Heart className="h-4 w-4" />
                    {project.likes + (liked ? 1 : 0)}
                  </Button>
                  <Button
                    variant={bookmarked ? "primary" : "outline"}
                    size="sm"
                    onClick={() => onToggleBookmark(project.id)}
                  >
                    <Bookmark className="h-4 w-4" />
                    {bookmarked ? "Saved" : "Save"}
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {project.githubUrl && (
                    <Button asChild variant="glass" size="sm">
                      <a href={project.githubUrl} target="_blank" rel="noreferrer">
                        <Github className="h-4 w-4 text-[#142D40]" />
                        {project.githubStars !== undefined
                          ? `${formatCompactNumber(project.githubStars)} stars`
                          : "Repository"}
                      </a>
                    </Button>
                  )}
                  {project.websiteUrl && (
                    <Button asChild variant="glass" size="sm">
                      <a href={project.websiteUrl} target="_blank" rel="noreferrer">
                        Website
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                  <Button asChild variant="primary" size="sm">
                    <Link href={`/projects/${project.slug}`} onClick={onClose}>
                      View Project
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
