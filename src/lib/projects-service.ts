import { CATEGORIES, PROJECTS } from "@/data/projects";
import { COLLECTIONS } from "@/data/collections";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import {
  CategoryItem,
  CategorySlug,
  CollectionItem,
  Platform,
  PricingModel,
  Project,
  ProjectType,
} from "@/types/hub";

export type SortOption =
  | "recently_published"
  | "recently_updated"
  | "most_liked"
  | "most_stars";

export interface DiscoverFilters {
  query?: string;
  category?: CategorySlug | "all";
  platform?: Platform | "all";
  pricing?: PricingModel | "all";
  license?: string | "all";
  projectType?: ProjectType | "all";
  sort?: SortOption;
}

function mapRowToProject(row: Record<string, unknown>): Project {
  const cat = row.categories as { slug?: string; name?: string } | null;
  const prof = row.profiles as {
    username?: string;
    display_name?: string;
    bio?: string;
  } | null;
  const tagsRows = (row.project_tags as { tag: string }[] | null) ?? [];
  const mediaRows =
    (row.project_media as
      | { storage_path?: string; external_url?: string; caption?: string; media_type?: string }[]
      | null) ?? [];
  const releaseRows =
    (row.project_releases as
      | {
          version: string;
          release_date?: string;
          release_notes?: string;
          assets?: { name: string; platform: Platform; format: string; size: string }[];
        }[]
      | null) ?? [];

  const displayName = prof?.display_name || prof?.username || "Independent Maker";
  const username = prof?.username || "maker";
  const updatedIso = String(row.updated_at ?? new Date().toISOString());
  const publishedIso = String(row.published_at ?? updatedIso);
  const coverImage =
    (row.cover_image_url as string | null) || "/images/projects/lumen-audio.jpg";

  const firstRelease = releaseRows[0];

  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline ?? ""),
    description: String(row.description ?? ""),
    category: (cat?.slug as CategorySlug) ?? "developer-tools",
    categoryLabel: cat?.name ?? "Developer Tools",
    projectType: (row.project_type as ProjectType) ?? "Developer Tool",
    tags: tagsRows.map((t) => t.tag),
    technologies: Array.isArray(row.technologies) ? (row.technologies as string[]) : [],
    platforms: Array.isArray(row.platforms) ? (row.platforms as Platform[]) : ["Web"],
    pricing: (row.pricing as PricingModel) ?? "Open Source",
    license: (row.license as string | null) ?? undefined,
    language: (row.language as string | null) ?? undefined,
    framework: (row.framework as string | null) ?? undefined,
    githubStars: typeof row.github_stars === "number" ? row.github_stars : undefined,
    forks: typeof row.forks === "number" ? row.forks : undefined,
    githubUrl: (row.github_url as string | null) ?? undefined,
    websiteUrl: (row.website_url as string | null) ?? undefined,
    version: String(row.version ?? "v0.1.0"),
    updatedAt: updatedIso.slice(0, 10),
    updatedDate: updatedIso.slice(0, 10),
    publishedAt: publishedIso.slice(0, 10),
    likes: typeof row.likes_count === "number" ? row.likes_count : 0,
    bookmarks: typeof row.bookmarks_count === "number" ? row.bookmarks_count : 0,
    featured: Boolean(row.featured),
    isDemo: Boolean(row.is_demo),
    creator: {
      username,
      displayName,
      role: "Creator",
      bio: prof?.bio ?? undefined,
      avatarInitials: displayName.slice(0, 2).toUpperCase(),
      avatarTint: "#248DD4",
    },
    iconBg: "linear-gradient(135deg, #248DD4 0%, #59C7DF 100%)",
    iconAccent: "#FFFFFF",
    iconGlyph: "sparkles",
    previewTheme: "canvas",
    previewImage: coverImage,
    longDescription: (row.long_description as string | null) ?? undefined,
    mediaGallery:
      mediaRows.length > 0
        ? mediaRows
            .filter((m) => Boolean(m.external_url || m.storage_path))
            .map((m) => ({
              src: m.external_url || coverImage,
              alt: m.caption || String(row.name),
              caption: m.caption || String(row.tagline ?? ""),
              type: m.media_type === "video" ? "video" : "image",
            }))
        : undefined,
    latestRelease: firstRelease
      ? {
          version: firstRelease.version,
          date: firstRelease.release_date ?? "",
          notes: firstRelease.release_notes ?? "",
          assets: Array.isArray(firstRelease.assets) ? firstRelease.assets : [],
        }
      : undefined,
  };
}

export async function getLivePublishedProjects(): Promise<{
  projects: Project[];
  source: "supabase" | "demo";
}> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select(
          "*, categories(slug, name), profiles(username, display_name, bio), project_tags(tag)"
        )
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(60);

      if (!error && data && data.length > 0) {
        return {
          projects: deduplicateProjects(
            data.map((row) => mapRowToProject(row as Record<string, unknown>))
          ),
          source: "supabase",
        };
      }
    } catch {
      // Fall back to clearly marked demo data
    }
  }

  return { projects: deduplicateProjects(PROJECTS), source: "demo" };
}

export async function getLiveProjectBySlug(
  slug: string
): Promise<{ project: Project | undefined; source: "supabase" | "demo" }> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select(
          "*, categories(slug, name), profiles(username, display_name, bio), project_tags(tag), project_media(storage_path, external_url, caption, media_type), project_releases(version, release_date, release_notes, assets)"
        )
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data) {
        return {
          project: mapRowToProject(data as Record<string, unknown>),
          source: "supabase",
        };
      }
    } catch {
      // Fall back to demo lookup
    }
  }

  return {
    project: PROJECTS.find((p) => p.slug === slug),
    source: "demo",
  };
}

export async function getLiveProjectsByCreator(
  username: string,
  excludeId?: string
): Promise<Project[]> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("projects")
        .select(
          "*, categories(slug, name), profiles!inner(username, display_name, bio), project_tags(tag)"
        )
        .eq("status", "published")
        .eq("profiles.username", username.toLowerCase());

      if (data && data.length > 0) {
        return data
          .map((row) => mapRowToProject(row as Record<string, unknown>))
          .filter((p) => p.id !== excludeId);
      }
    } catch {
      // Fall back to demo projects
    }
  }

  return PROJECTS.filter(
    (p) => p.creator.username.toLowerCase() === username.toLowerCase() && p.id !== excludeId
  );
}

export function getAllProjects(): Project[] {
  return PROJECTS;
}

export function getAllCategories(): CategoryItem[] {
  return CATEGORIES;
}

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getProjectsByCreator(
  username: string,
  excludeId?: string
): Project[] {
  return PROJECTS.filter(
    (p) => p.creator.username === username && p.id !== excludeId
  );
}

export function getRelatedProjects(
  project: Project,
  limit = 3,
  pool: Project[] = PROJECTS
): Project[] {
  return pool
    .filter((p) => p.id !== project.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === project.category) score += 3;
      const sharedTags = candidate.tags.filter((t) => project.tags.includes(t));
      score += sharedTags.length * 2;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function deduplicateProjects(projects: Project[]): Project[] {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const result: Project[] = [];
  for (const p of projects) {
    if (seenIds.has(p.id) || seenSlugs.has(p.slug)) continue;
    seenIds.add(p.id);
    seenSlugs.add(p.slug);
    result.push(p);
  }
  return result;
}

export function getCategoriesWithRealCounts(pool: Project[]): CategoryItem[] {
  const counts = new Map<CategorySlug, number>();
  for (const p of pool) {
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }
  return CATEGORIES.map((cat) => ({
    ...cat,
    count: counts.get(cat.slug) ?? 0,
  }));
}

export function getCategoryBySlug(slug: string): CategoryItem | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getAllCollections(): CollectionItem[] {
  return COLLECTIONS;
}

export function getCollectionBySlug(slug: string): CollectionItem | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function resolveCollectionProjects(
  collection: CollectionItem,
  pool: Project[]
): Project[] {
  const bySlug = new Map(pool.map((p) => [p.slug, p]));
  const matched: Project[] = [];
  const seen = new Set<string>();

  for (const slug of collection.projectSlugs) {
    const found = bySlug.get(slug);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      matched.push(found);
    }
  }

  // If live Supabase data has additional projects in the collection's focus categories, include them cleanly
  for (const p of pool) {
    if (!seen.has(p.id) && collection.categoryFocus.includes(p.category) && matched.length < 6) {
      seen.add(p.id);
      matched.push(p);
    }
  }

  return matched;
}

export function getAvailableLicenses(pool: Project[] = PROJECTS): string[] {
  const set = new Set<string>();
  for (const p of pool) {
    if (p.license) set.add(p.license);
  }
  return Array.from(set).sort();
}

export function filterAndSortProjects(
  filters: DiscoverFilters,
  pool: Project[] = PROJECTS
): Project[] {
  const q = (filters.query ?? "").trim().toLowerCase();
  const category = filters.category ?? "all";
  const platform = filters.platform ?? "all";
  const pricing = filters.pricing ?? "all";
  const license = filters.license ?? "all";
  const projectType = filters.projectType ?? "all";
  const sort = filters.sort ?? "recently_published";

  const filtered = pool.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (platform !== "all" && !p.platforms.includes(platform)) return false;
    if (pricing !== "all" && p.pricing !== pricing) return false;
    if (license !== "all" && p.license !== license) return false;
    if (projectType !== "all" && p.projectType !== projectType) return false;

    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.creator.displayName.toLowerCase().includes(q) ||
      p.creator.username.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q)) ||
      p.technologies.some((tech) => tech.toLowerCase().includes(q))
    );
  });

  return [...filtered].sort((a, b) => {
    if (sort === "recently_updated") {
      return b.updatedDate.localeCompare(a.updatedDate);
    }
    if (sort === "most_liked") {
      return b.likes - a.likes;
    }
    if (sort === "most_stars") {
      return (b.githubStars ?? 0) - (a.githubStars ?? 0);
    }
    return b.publishedAt.localeCompare(a.publishedAt);
  });
}
