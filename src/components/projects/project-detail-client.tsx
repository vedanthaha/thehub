"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Flag,
  Github,
  Heart,
  Maximize2,
  Share2,
  Star,
  X,
  AudioWaveform,
  Terminal,
  BookOpen,
  Sparkles,
  Compass,
  LayoutGrid,
  Workflow,
  Feather,
  Type,
} from "lucide-react";
import { Project } from "@/types/hub";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import { ProjectCard } from "@/components/projects/project-card";
import { cn, formatCompactNumber } from "@/lib/utils";

function DetailIcon({
  glyph,
  bg,
  accent,
}: {
  glyph: string;
  bg: string;
  accent: string;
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
  return (
    <span
      className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] shadow-[0_10px_24px_-8px_rgba(20,45,64,0.28),inset_0_1px_0_rgba(255,255,255,0.45)]"
      style={{ background: bg, color: accent }}
      aria-hidden="true"
    >
      <Icon className="h-7 w-7" />
    </span>
  );
}

interface ProjectDetailClientProps {
  project: Project;
  moreFromCreator: Project[];
  relatedProjects: Project[];
}

export function ProjectDetailClient({
  project,
  moreFromCreator,
  relatedProjects,
}: ProjectDetailClientProps) {
  const gallery = React.useMemo(() => {
    if (project.mediaGallery && project.mediaGallery.length > 0) {
      return project.mediaGallery;
    }
    return [
      {
        src: project.previewImage,
        alt: `${project.name} — ${project.tagline}`,
        caption: project.tagline,
        type: "image" as const,
      },
    ];
  }, [project]);

  const [activeMediaIndex, setActiveMediaIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [liked, setLiked] = React.useState(false);
  const [bookmarked, setBookmarked] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [reportReason, setReportReason] = React.useState("Broken links or metadata");
  const [reportSubmitted, setReportSubmitted] = React.useState(false);

  const [relatedLikes, setRelatedLikes] = React.useState<Set<string>>(() => new Set());
  const [relatedBookmarks, setRelatedBookmarks] = React.useState<Set<string>>(() => new Set());

  const activeMedia = gallery[activeMediaIndex] ?? gallery[0];
  const likeCount = project.likes + (liked ? 1 : 0);
  const isLiveUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    project.id
  );

  React.useEffect(() => {
    if (!isLiveUuid) return;
    fetch(`/api/projects/${project.id}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "view" }),
    }).catch(() => {});
  }, [isLiveUuid, project.id]);

  const handleToggleLike = async () => {
    setLiked((v) => !v);
    if (!isLiveUuid) return;
    try {
      const res = await fetch(`/api/projects/${project.id}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like" }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.active === "boolean") setLiked(data.active);
      }
    } catch {
      // keep optimistic UI
    }
  };

  const handleToggleBookmark = async () => {
    setBookmarked((v) => !v);
    if (!isLiveUuid) return;
    try {
      const res = await fetch(`/api/projects/${project.id}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bookmark" }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.active === "boolean") setBookmarked(data.active);
      }
    } catch {
      // keep optimistic UI
    }
  };

  const prevSlide = React.useCallback(() => {
    setActiveMediaIndex((i) => (i - 1 + gallery.length) % gallery.length);
  }, [gallery.length]);

  const nextSlide = React.useCallback(() => {
    setActiveMediaIndex((i) => (i + 1) % gallery.length);
  }, [gallery.length]);

  React.useEffect(() => {
    if (!lightboxOpen || gallery.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, gallery.length, prevSlide, nextSlide]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const technicalRows = [
    { label: "Language", value: project.language },
    { label: "Framework", value: project.framework },
    { label: "License", value: project.license },
    {
      label: "GitHub stars",
      value:
        project.githubStars !== undefined
          ? formatCompactNumber(project.githubStars)
          : undefined,
    },
    {
      label: "Forks",
      value: project.forks !== undefined ? formatCompactNumber(project.forks) : undefined,
    },
    { label: "Platforms", value: project.platforms.join(" · ") },
    { label: "Last updated", value: project.updatedAt },
  ].filter((row) => Boolean(row.value));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#D6E6F2]"
          >
            <div className="flex items-center gap-2 font-sans text-[14px] text-[#5C7487]">
              <Link
                href="/discover"
                className="inline-flex items-center gap-1.5 font-medium text-[#142D40] hover:text-[#248DD4]"
              >
                <ArrowLeft className="h-4 w-4" />
                Discover
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href={`/discover?category=${project.category}`}
                className="hover:text-[#248DD4]"
              >
                {project.categoryLabel}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#142D40] font-medium truncate">{project.name}</span>
            </div>

            {project.isDemo && (
              <span className="font-sans text-[13px] text-[#5C7487]">
                Sample exhibition listing · placeholder stats
              </span>
            )}
          </nav>

          {/* A. Project Identity Header */}
          <header className="pt-8 pb-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="min-w-0 lg:col-span-8 space-y-4">
              <div className="flex items-start gap-4">
                <DetailIcon
                  glyph={project.iconGlyph}
                  bg={project.iconBg}
                  accent={project.iconAccent}
                />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-medium text-[#248DD4]">
                    {project.categoryLabel} · {project.projectType}
                  </p>
                  <h1 className="mt-1 font-display text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-[#142D40] sm:text-[42px]">
                    {project.name}
                  </h1>
                </div>
              </div>

              <p className="max-w-3xl font-sans text-[18px] leading-[1.55] text-[#455E72] sm:text-[19px]">
                {project.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[14px] text-[#5C7487]">
                <span>
                  by{" "}
                  <a
                    href="#creator"
                    className="font-medium text-[#142D40] hover:text-[#248DD4]"
                  >
                    {project.creator.displayName}
                  </a>
                </span>
                <span aria-hidden="true">·</span>
                <span>{project.pricing}</span>
                {project.license && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{project.license}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[13px]">{project.version}</span>
              </div>
            </div>

            {/* Primary Links + Community Actions */}
            <div className="flex flex-wrap items-center gap-2.5 lg:col-span-4 lg:justify-end">
              {project.githubUrl && (
                <Button asChild variant="glass" size="md">
                  <a href={project.githubUrl} target="_blank" rel="noreferrer">
                    <Github className="h-4 w-4 text-[#142D40]" />
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#5C7487]" />
                  </a>
                </Button>
              )}
              {project.websiteUrl && (
                <Button asChild variant="primary" size="md">
                  <a href={project.websiteUrl} target="_blank" rel="noreferrer">
                    Website
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              )}

              <div className="flex items-center gap-1.5 pt-1 sm:pt-0">
                <button
                  type="button"
                  onClick={handleToggleLike}
                  aria-pressed={liked}
                  aria-label={liked ? `Unlike ${project.name}` : `Like ${project.name}`}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-[10px] border px-3.5 font-sans text-[14px] font-medium transition-colors cursor-pointer tabular-nums",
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
                  onClick={handleToggleBookmark}
                  aria-pressed={bookmarked}
                  aria-label={bookmarked ? "Remove bookmark" : "Bookmark project"}
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-[10px] border transition-colors cursor-pointer",
                    bookmarked
                      ? "border-[#248DD4]/50 bg-[#E8F4FB] text-[#1B6CA8]"
                      : "border-[#D6E6F2] bg-white text-[#5C7487] hover:text-[#142D40]"
                  )}
                >
                  <Bookmark
                    className={cn("h-4 w-4", bookmarked && "fill-[#248DD4] text-[#248DD4]")}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Copy project link"
                  className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[#D6E6F2] bg-white px-3 font-sans text-[14px] font-medium text-[#5C7487] hover:text-[#142D40] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#71B96A]" />
                      <span className="text-[#2F6D2A]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Share</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* B. Media Gallery */}
          <section aria-label="Project media gallery" className="space-y-4">
            <div className="aero-card rounded-[20px] p-2.5 sm:p-3">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] border border-[#D6E6F2] bg-[#F5FBFE]">
                <Image
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  className="object-cover object-center"
                />

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open media in lightbox"
                  className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-[8px] border border-white/80 bg-white/90 px-3 py-1.5 font-sans text-[13px] font-medium text-[#142D40] shadow-sm backdrop-blur-md hover:bg-white cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#248DD4]" />
                  Expand
                </button>

                {gallery.length > 1 && (
                  <div className="absolute left-3.5 bottom-3.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="Previous screenshot"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/80 bg-white/90 text-[#142D40] shadow-sm hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next screenshot"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-white/80 bg-white/90 text-[#142D40] shadow-sm hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-sans text-[14px] text-[#5C7487]">
                  {activeMedia.caption}
                </p>

                {gallery.length > 1 && (
                  <div className="flex items-center gap-2">
                    {gallery.map((item, idx) => (
                      <button
                        key={item.src + idx}
                        type="button"
                        onClick={() => setActiveMediaIndex(idx)}
                        aria-label={`View media ${idx + 1}`}
                        className={cn(
                          "relative h-12 w-20 overflow-hidden rounded-[8px] border transition-all cursor-pointer",
                          idx === activeMediaIndex
                            ? "border-[#248DD4] ring-2 ring-[#248DD4]/25"
                            : "border-[#D6E6F2] opacity-70 hover:opacity-100"
                        )}
                      >
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Main Content + Technical & Download Sidebar */}
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* C. Project Description & Documentation */}
            <article className="min-w-0 lg:col-span-8 space-y-8">
              <section className="aero-card rounded-[20px] p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-[24px] font-bold tracking-[-0.02em] text-[#142D40]">
                  About {project.name}
                </h2>
                <p className="font-sans text-[17px] leading-[1.66] text-[#142D40]/90">
                  {project.description}
                </p>

                {project.longDescription && (
                  <div className="border-t border-[#D6E6F2] pt-5">
                    <SafeMarkdown content={project.longDescription} />
                  </div>
                )}

                {project.tags.length > 0 && (
                  <div className="border-t border-[#D6E6F2] pt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-sans text-[14px] text-[#5C7487]">
                    <span className="font-medium text-[#142D40]">Topics:</span>
                    {project.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/discover?q=${encodeURIComponent(tag)}`}
                        className="hover:text-[#248DD4]"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              {/* F. Creator Section */}
              <section
                id="creator"
                className="aero-card rounded-[20px] p-6 sm:p-8 space-y-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <span
                      className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-full font-display text-[17px] font-bold text-white"
                      style={{ backgroundColor: project.creator.avatarTint }}
                      aria-hidden="true"
                    >
                      {project.creator.avatarInitials}
                    </span>
                    <div>
                      <h2 className="font-display text-[20px] font-bold text-[#142D40]">
                        {project.creator.displayName}
                      </h2>
                      <p className="font-sans text-[14px] text-[#5C7487]">
                        @{project.creator.username} · {project.creator.role}
                      </p>
                    </div>
                  </div>

                  <Button asChild variant="outline" size="sm">
                    <Link href={`/u/${project.creator.username}`}>
                      View creator profile
                    </Link>
                  </Button>
                </div>

                {project.creator.bio && (
                  <p className="font-sans text-[15.5px] leading-[1.6] text-[#455E72]">
                    {project.creator.bio}
                  </p>
                )}

                {moreFromCreator.length > 0 && (
                  <div className="border-t border-[#D6E6F2] pt-5">
                    <h3 className="font-display text-[16px] font-bold text-[#142D40] mb-3">
                      More from {project.creator.displayName}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {moreFromCreator.map((item) => (
                        <ProjectCard
                          key={item.id}
                          project={item}
                          variant="editorial"
                          href={`/projects/${item.slug}`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </article>

            {/* D & E. Sidebar: Downloads/Releases + Technical Info + Report */}
            <aside className="min-w-0 lg:col-span-4 space-y-6">
              {/* Downloads & Releases */}
              <section className="aero-card rounded-[20px] p-5 sm:p-6 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-[19px] font-bold text-[#142D40]">
                    Releases &amp; Downloads
                  </h2>
                  <span className="font-mono text-[13px] font-medium text-[#248DD4]">
                    {project.latestRelease?.version ?? project.version}
                  </span>
                </div>

                {project.latestRelease ? (
                  <div className="space-y-4">
                    <p className="font-sans text-[14px] leading-relaxed text-[#5C7487]">
                      {project.latestRelease.notes}
                    </p>
                    <p className="font-sans text-[13px] text-[#5C7487]">
                      Released {project.latestRelease.date}
                    </p>

                    <div className="divide-y divide-[#D6E6F2] border-t border-b border-[#D6E6F2]">
                      {project.latestRelease.assets.map((asset) => (
                        <div
                          key={asset.name}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[12.5px] font-medium text-[#142D40]">
                              {asset.name}
                            </p>
                            <p className="font-sans text-[12.5px] text-[#5C7487]">
                              {asset.platform} · {asset.format} · {asset.size}
                            </p>
                          </div>
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`View ${asset.name} on GitHub`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#D6E6F2] bg-white text-[#248DD4] hover:bg-[#F5FBFE]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>

                    <p className="font-sans text-[12.5px] text-[#5C7487]">
                      Sample release manifest. Executables are linked via external GitHub Releases rather than hosted directly.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="font-sans text-[14px] text-[#5C7487]">
                      Supported on {project.platforms.join(", ")}. Check the project repository or official site for packages.
                    </p>
                    {project.githubUrl && (
                      <Button asChild variant="glass" size="sm" className="w-full justify-center">
                        <a href={project.githubUrl} target="_blank" rel="noreferrer">
                          <Github className="h-4 w-4" />
                          View GitHub Releases
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </section>

              {/* E. Technical Information */}
              <section className="aero-card rounded-[20px] p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-[19px] font-bold text-[#142D40]">
                  Technical Details
                </h2>

                <dl className="divide-y divide-[#D6E6F2]">
                  {technicalRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 py-2.5 text-[14px]"
                    >
                      <dt className="font-sans text-[#5C7487]">{row.label}</dt>
                      <dd className="font-sans font-medium text-[#142D40] text-right tabular-nums">
                        {row.label === "GitHub stars" ? (
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-[#248DD4] text-[#248DD4]" />
                            {row.value}
                          </span>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              {/* G. Community Actions / Report */}
              <section className="aero-card rounded-[20px] p-5 flex items-center justify-between gap-3">
                <span className="font-sans text-[13.5px] text-[#5C7487]">
                  Notice an issue with this listing?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setReportSubmitted(false);
                    setReportOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 font-sans text-[13.5px] font-medium text-[#5C7487] hover:text-[#142D40] cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report
                </button>
              </section>
            </aside>
          </div>

          {/* H. Related Projects */}
          {relatedProjects.length > 0 && (
            <section className="mt-16 border-t border-[#D6E6F2] pt-12">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-sans text-[13px] font-medium text-[#248DD4]">
                    Related Software
                  </p>
                  <h2 className="mt-1 font-display text-[28px] font-bold tracking-[-0.025em] text-[#142D40]">
                    Explore similar projects
                  </h2>
                </div>
                <Link
                  href="/discover"
                  className="font-sans text-[14px] font-medium text-[#248DD4] hover:underline"
                >
                  Browse all →
                </Link>
              </div>

              <div className="mt-7 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {relatedProjects.map((item) => (
                  <ProjectCard
                    key={item.id}
                    project={item}
                    variant="editorial"
                    href={`/projects/${item.slug}`}
                    liked={relatedLikes.has(item.id)}
                    bookmarked={relatedBookmarks.has(item.id)}
                    onToggleLike={(id) => toggleSet(setRelatedLikes, id)}
                    onToggleBookmark={(id) => toggleSet(setRelatedBookmarks, id)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />

      {/* Media Lightbox Dialog */}
      <Dialog.Root open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0F2436]/75 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 rounded-[20px] border border-[#D6E6F2] bg-white p-4 shadow-2xl focus:outline-none">
            <div className="flex items-center justify-between gap-4 pb-3">
              <Dialog.Title className="font-display text-[18px] font-bold text-[#142D40]">
                {project.name} — Media ({activeMediaIndex + 1} / {gallery.length})
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close lightbox"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#D6E6F2] bg-white text-[#142D40] hover:bg-[#F5FBFE] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] bg-[#F5FBFE]">
              <Image
                src={activeMedia.src}
                alt={activeMedia.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-4">
              <p className="font-sans text-[14px] text-[#5C7487]">
                {activeMedia.caption}
              </p>
              {gallery.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={prevSlide}>
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button variant="outline" size="sm" onClick={nextSlide}>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Report Project Dialog */}
      <Dialog.Root open={reportOpen} onOpenChange={setReportOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[#142D40]/25 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[20px] aero-glass p-6 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-display text-[20px] font-bold text-[#142D40]">
                  Report {project.name}
                </Dialog.Title>
                <Dialog.Description className="mt-1 font-sans text-[14px] text-[#5C7487]">
                  Flag inaccurate metadata, broken links, or unsafe software.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close report dialog"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#D6E6F2] bg-white text-[#142D40] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            {reportSubmitted ? (
              <div className="mt-5 space-y-4">
                <p className="rounded-xl bg-[#ECF7EB] p-3.5 font-sans text-[14px] text-[#2F6D2A]">
                  Report recorded for review (demo mode — moderation persistence
                  will connect to Supabase in Phase 3).
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full justify-center"
                  onClick={() => setReportOpen(false)}
                >
                  Done
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setReportSubmitted(true);
                }}
                className="mt-5 space-y-4"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="report-reason"
                    className="block font-sans text-[14px] font-medium text-[#142D40]"
                  >
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[#D6E6F2] bg-white px-3 font-sans text-[14px] text-[#142D40]"
                  >
                    <option>Broken links or metadata</option>
                    <option>Misleading or spam listing</option>
                    <option>Suspicious executable or security concern</option>
                    <option>Copyright or attribution issue</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setReportOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Submit report
                  </Button>
                </div>
              </form>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
