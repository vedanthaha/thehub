export type Platform =
  | "macOS"
  | "Windows"
  | "Linux"
  | "Web"
  | "CLI"
  | "iOS"
  | "Android"
  | "Extension";

export type PricingModel =
  | "Free"
  | "Open Source"
  | "Freemium"
  | "Paid"
  | "Experimental";

export type ProjectType =
  | "Desktop App"
  | "Web App"
  | "CLI Utility"
  | "AI & Agent"
  | "Developer Tool"
  | "Automation"
  | "Game";

export type CategorySlug =
  | "developer-tools"
  | "ai-ml"
  | "productivity"
  | "desktop-apps"
  | "web-apps"
  | "design-creative"
  | "automation"
  | "utilities"
  | "games"
  | "open-source";

export interface Creator {
  username: string;
  displayName: string;
  role: string;
  bio?: string;
  avatarInitials: string;
  avatarTint: string;
  verified?: boolean;
}

export type PreviewTheme =
  | "waveform"
  | "terminal"
  | "canvas"
  | "workspace"
  | "shader"
  | "atlas"
  | "automator"
  | "arcade"
  | "prism";

export interface ProjectMediaItem {
  src: string;
  alt: string;
  caption: string;
  type?: "image" | "video";
}

export interface ProjectReleaseAsset {
  name: string;
  platform: Platform;
  format: string;
  size: string;
}

export interface ProjectRelease {
  version: string;
  date: string;
  notes: string;
  assets: ProjectReleaseAsset[];
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: CategorySlug;
  categoryLabel: string;
  projectType: ProjectType;
  tags: string[];
  technologies: string[];
  platforms: Platform[];
  pricing: PricingModel;
  license?: string;
  language?: string;
  framework?: string;
  githubStars?: number;
  forks?: number;
  githubUrl?: string;
  websiteUrl?: string;
  version: string;
  updatedAt: string;
  updatedDate: string;
  publishedAt: string;
  likes: number;
  bookmarks: number;
  trendingRank?: number;
  featured?: boolean;
  creator: Creator;
  iconBg: string;
  iconAccent: string;
  iconGlyph: string;
  previewTheme: PreviewTheme;
  previewImage: string;
  isDemo?: boolean;
  mediaType?: "interactive" | "screenshot" | "video";
  mediaLabel?: string;
  longDescription?: string;
  mediaGallery?: ProjectMediaItem[];
  latestRelease?: ProjectRelease;
}

export interface CategoryItem {
  slug: CategorySlug;
  name: string;
  description: string;
  count: number;
  accent: string;
  illustration: string;
}

export interface CollectionItem {
  slug: string;
  name: string;
  description: string;
  editor: {
    name: string;
    role: string;
  };
  projectSlugs: string[];
  categoryFocus: CategorySlug[];
  accentTint: string;
}
