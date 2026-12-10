"use client";

import * as React from "react";
import Link from "next/link";
import {
  AudioWaveform,
  Terminal,
  BookOpen,
  Sparkles,
  Compass,
  LayoutGrid,
  Workflow,
  Feather,
  Type,
  Star,
  Heart,
  Bookmark,
  ArrowUpRight,
  Github,
} from "lucide-react";
import { Project } from "@/types/hub";
import { ProjectPreview } from "@/components/projects/project-preview";
import { cn, formatCompactNumber } from "@/lib/utils";

function ProjectIcon({
  glyph,
  bg,
  accent,
  size = "md",
}: {
  glyph: string;
  bg: string;
  accent: string;
  size?: "sm" | "md" | "lg";
}) {
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    wave: AudioWaveform,
    terminal: Terminal,
    book: BookOpen,
    sparkles: Sparkles,
    compass: Compass,
    layout: LayoutGrid,
    workflow: Workflow,
    feather: Feather,
    type: Type,
  };
  const Icon = icons[glyph] ?? Sparkles;

  const sizeMap = {
    sm: "h-9 w-9 rounded-[10px]",
    md: "h-10 w-10 rounded-[11px]",
    lg: "h-11 w-11 rounded-[12px]",
  };

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center shadow-[0_6px_14px_-6px_rgba(20,45,64,0.22),inset_0_1px_0_rgba(255,255,255,0.4)]",
        sizeMap[size]
      )}
      style={{ background: bg, color: accent }}
      aria-hidden="true"
    >
      <Icon className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
    </span>
  );
}

interface ProjectCardProps {
  project: Project;
  variant?: "featured" | "editorial" | "compact";
  reversed?: boolean;
  href?: string;
  showGithubLink?: boolean;
  liked?: boolean;
  bookmarked?: boolean;
  onToggleLike?: (id: string) => void;
  onToggleBookmark?: (id: string) => void;
  onSelect?: (project: Project) => void;
}

export function ProjectCard({
  project,
  variant = "editorial",
  reversed = false,
  href,
  showGithubLink = false,
  liked = false,
  bookmarked = false,
  onToggleLike,
  onToggleBookmark,
  onSelect,
}: ProjectCardProps) {
  const likeCount = project.likes + (liked ? 1 : 0);

  if (variant === "compact") {
    return (
      <article className="group flex min-w-0 items-center justify-between gap-3 py-3.5 px-4 sm:gap-4 sm:px-5 transition-colors hover:bg-[#F5FBFE]/70">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          {project.trendingRank && (
            <span className="font-mono text-[14px] font-medium text-[#248DD4] w-5 text-center tabular-nums shrink-0">
              0{project.trendingRank}
            </span>
          )}
          <button
            type="button"
            onClick={() => onSelect?.(project)}
            className="hidden sm:block w-20 shrink-0 cursor-pointer focus-visible:rounded-lg"
          >
            <ProjectPreview
              src={project.previewImage}
              alt={`${project.name} preview`}
              className="aspect-[16/10] rounded-[8px]"
              sizes="80px"
            />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-baseline gap-2.5">
              {href ? (
                <Link
                  href={href}
                  className="truncate font-display text-[16px] font-bold tracking-[-0.015em] text-[#142D40] hover:text-[#248DD4] text-left"
                >
                  {project.name}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect?.(project)}
                  className="truncate font-display text-[16px] font-bold tracking-[-0.015em] text-[#142D40] hover:text-[#248DD4] text-left cursor-pointer"
                >
                  {project.name}
                </button>
              )}
              <span className="hidden sm:inline shrink-0 font-sans text-[13px] font-medium text-[#5C7487]">
                {project.categoryLabel}
              </span>
            </div>
            <p className="mt-0.5 truncate font-sans text-[14px] text-[#5C7487]">
              {project.tagline}
            </p>
            <p className="mt-0.5 truncate font-sans text-[12.5px] text-[#5C7487]">
              by {project.creator.displayName}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {project.githubStars !== undefined && (
            <span className="hidden md:inline-flex items-center gap-1 font-sans text-[13px] font-medium text-[#142D40] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-[#248DD4] text-[#248DD4]" />
              {formatCompactNumber(project.githubStars)}
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleLike?.(project.id)}
              aria-label={liked ? `Unlike ${project.name}` : `Like ${project.name}`}
              aria-pressed={liked}
              className={cn(
                "inline-flex h-8 items-center gap-1 rounded-[7px] border px-2.5 font-sans text-[13px] font-medium transition-colors cursor-pointer tabular-nums",
                liked
                  ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                  : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", liked && "fill-[#248DD4] text-[#248DD4]")} />
              {likeCount}
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark?.(project.id)}
              aria-label={
                bookmarked ? `Remove ${project.name} from bookmarks` : `Bookmark ${project.name}`
              }
              aria-pressed={bookmarked}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-[7px] border transition-colors cursor-pointer",
                bookmarked
                  ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                  : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
              )}
            >
              <Bookmark className={cn("h-3.5 w-3.5", bookmarked && "fill-[#248DD4] text-[#248DD4]")} />
            </button>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "featured") {
    return (
      <article className="group grid gap-8 py-8 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className={cn("min-w-0 lg:col-span-7", reversed && "lg:order-2")}>
          <div className="aero-card rounded-[20px] p-2.5">
            <button
              type="button"
              onClick={() => onSelect?.(project)}
              className="block w-full text-left cursor-pointer focus-visible:rounded-[14px]"
            >
              <ProjectPreview
                src={project.previewImage}
                alt={`${project.name} — ${project.tagline}`}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="aspect-[16/10] rounded-[14px]"
              />
            </button>
          </div>
        </div>

        <div className={cn("flex min-w-0 flex-col justify-between gap-5 lg:col-span-5", reversed && "lg:order-1")}>
          <div className="space-y-4">
            <p className="font-sans text-[13px] font-medium tracking-[0.02em] text-[#248DD4]">
              {project.categoryLabel}
            </p>

            <div className="flex items-start gap-3.5">
              <ProjectIcon
                glyph={project.iconGlyph}
                bg={project.iconBg}
                accent={project.iconAccent}
                size="lg"
              />
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelect?.(project)}
                  className="inline-flex items-center gap-1.5 font-display text-[26px] font-bold leading-tight tracking-[-0.025em] text-[#142D40] hover:text-[#248DD4] text-left cursor-pointer"
                >
                  {project.name}
                  <ArrowUpRight className="h-4.5 w-4.5 text-[#5C7487] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <p className="mt-0.5 font-sans text-[14px] text-[#5C7487]">
                  by {project.creator.displayName}
                </p>
              </div>
            </div>

            <p className="font-sans text-[16px] leading-[1.64] text-[#142D40]/90">
              {project.description}
            </p>

            <div className="space-y-1 font-sans text-[14px] text-[#5C7487]">
              <p>{project.platforms.join(" · ")}</p>
              <p>
                {[project.pricing, project.license].filter(Boolean).join(" · ")}{" "}
                <span className="text-[#B7D4E6]">·</span>{" "}
                <span className="font-mono text-[13px]">{project.version}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#D6E6F2] pt-4">
            <div className="flex items-center gap-2 font-sans text-[14px] text-[#5C7487] tabular-nums">
              {project.githubStars !== undefined && (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#142D40]">
                  <Star className="h-3.5 w-3.5 fill-[#248DD4] text-[#248DD4]" />
                  {formatCompactNumber(project.githubStars)} GitHub stars
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleLike?.(project.id)}
                aria-label={liked ? `Unlike ${project.name}` : `Like ${project.name}`}
                aria-pressed={liked}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-[8px] border px-3 font-sans text-[14px] font-medium transition-colors cursor-pointer tabular-nums",
                  liked
                    ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                    : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
                )}
              >
                <Heart className={cn("h-4 w-4", liked && "fill-[#248DD4] text-[#248DD4]")} />
                {likeCount}
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark?.(project.id)}
                aria-label={
                  bookmarked ? `Remove ${project.name} from bookmarks` : `Bookmark ${project.name}`
                }
                aria-pressed={bookmarked}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-[8px] border transition-colors cursor-pointer",
                  bookmarked
                    ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                    : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
                )}
              >
                <Bookmark
                  className={cn("h-4 w-4", bookmarked && "fill-[#248DD4] text-[#248DD4]")}
                />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Default: "editorial" visual-first porcelain card with pure typographic metadata
  return (
    <article className="aero-card group flex min-w-0 flex-col justify-between rounded-[18px] p-4 sm:p-5">
      <div className="min-w-0">
        {href ? (
          <Link
            href={href}
            className="block w-full text-left focus-visible:rounded-[12px]"
          >
            <ProjectPreview
              src={project.previewImage}
              alt={`${project.name} — ${project.tagline}`}
              className="aspect-[16/10] rounded-[12px]"
            />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onSelect?.(project)}
            className="block w-full text-left cursor-pointer focus-visible:rounded-[12px]"
          >
            <ProjectPreview
              src={project.previewImage}
              alt={`${project.name} — ${project.tagline}`}
              className="aspect-[16/10] rounded-[12px]"
            />
          </button>
        )}

        <p className="mt-4 font-sans text-[13px] font-medium text-[#248DD4]">
          {project.categoryLabel}
        </p>

        <div className="mt-2 flex items-center gap-3 min-w-0">
          <ProjectIcon
            glyph={project.iconGlyph}
            bg={project.iconBg}
            accent={project.iconAccent}
            size="md"
          />
          <div className="min-w-0 flex-1">
            {href ? (
              <Link
                href={href}
                className="block w-full truncate font-display text-[19px] font-bold tracking-[-0.02em] text-[#142D40] hover:text-[#248DD4] text-left"
              >
                {project.name}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onSelect?.(project)}
                className="block w-full truncate font-display text-[19px] font-bold tracking-[-0.02em] text-[#142D40] hover:text-[#248DD4] text-left cursor-pointer"
              >
                {project.name}
              </button>
            )}
            <p className="truncate font-sans text-[14px] text-[#5C7487]">
              by {project.creator.displayName}
            </p>
          </div>
        </div>

        <p className="mt-3 font-sans text-[15px] leading-[1.58] text-[#455E72] line-clamp-2">
          {project.tagline}
        </p>

        <div className="mt-3 space-y-0.5 font-sans text-[13px] text-[#5C7487]">
          <p>{project.platforms.slice(0, 3).join(" · ")}</p>
          <p>
            {[project.pricing, project.license].filter(Boolean).join(" · ")}{" "}
            <span className="text-[#B7D4E6]">·</span>{" "}
            <span className="font-mono text-[12.5px]">{project.version}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#D6E6F2] pt-3.5">
        <div className="font-sans text-[14px] text-[#5C7487] tabular-nums">
          {project.githubStars !== undefined && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#142D40]">
              <Star className="h-3.5 w-3.5 fill-[#248DD4] text-[#248DD4]" />
              {formatCompactNumber(project.githubStars)} GitHub stars
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {showGithubLink && project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.name} GitHub repository`}
              className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-[7px] border border-[#D6E6F2] bg-white text-[#5C7487] transition-colors hover:text-[#142D40]"
            >
              <Github className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onToggleLike?.(project.id)}
            aria-label={liked ? `Unlike ${project.name}` : `Like ${project.name}`}
            aria-pressed={liked}
            className={cn(
              "inline-flex h-8.5 items-center gap-1.5 rounded-[7px] border px-2.5 font-sans text-[13.5px] font-medium transition-colors cursor-pointer tabular-nums",
              liked
                ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", liked && "fill-[#248DD4] text-[#248DD4]")} />
            {likeCount}
          </button>
          <button
            type="button"
            onClick={() => onToggleBookmark?.(project.id)}
            aria-label={
              bookmarked ? `Remove ${project.name} from bookmarks` : `Bookmark ${project.name}`
            }
            aria-pressed={bookmarked}
            className={cn(
              "inline-flex h-8.5 w-8.5 items-center justify-center rounded-[7px] border transition-colors cursor-pointer",
              bookmarked
                ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
            )}
          >
            <Bookmark className={cn("h-3.5 w-3.5", bookmarked && "fill-[#248DD4] text-[#248DD4]")} />
          </button>
        </div>
      </div>
    </article>
  );
}
