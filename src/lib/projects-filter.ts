import { CATEGORIES, PROJECTS } from "@/data/projects";
import {
  CategoryItem,
  CategorySlug,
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
