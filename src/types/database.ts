export type ProjectStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "archived";

export interface ProfileRow {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  cover_image_url: string | null;
  website_url: string | null;
  github_url: string | null;
  social_links: Record<string, string>;
  role: "user" | "admin";
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  long_description: string;
  category_id: string | null;
  project_type: string;
  platforms: string[];
  technologies: string[];
  pricing: string;
  license: string | null;
  language: string | null;
  framework: string | null;
  version: string;
  github_url: string | null;
  github_repo_id: number | null;
  github_stars: number | null;
  forks: number | null;
  website_url: string | null;
  docs_url: string | null;
  demo_url: string | null;
  icon_url: string | null;
  cover_image_url: string | null;
  status: ProjectStatus;
  featured: boolean;
  is_demo: boolean;
  likes_count: number;
  bookmarks_count: number;
  views_count: number;
  downloads_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
