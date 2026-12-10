import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "webp",
  "avif",
] as const;

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PROJECT_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB

export function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine(isValidHttpUrl, { message: "Must be a valid http:// or https:// URL" })
  .optional()
  .or(z.literal(""));

export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9_-]{2,29}$/, {
      message: "Username must be 3–30 characters (lowercase letters, numbers, - or _).",
    }),
  display_name: z
    .string()
    .trim()
    .min(1, "Display name is required.")
    .max(80, "Display name must be 80 characters or fewer."),
  bio: z.string().trim().max(500, "Bio must be 500 characters or fewer.").default(""),
  website_url: optionalHttpUrlSchema,
  github_url: optionalHttpUrlSchema,
  twitter_url: optionalHttpUrlSchema,
});

export function validateImageFile(
  file: File,
  maxBytes: number
): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (
    !ALLOWED_IMAGE_EXTENSIONS.includes(
      ext as (typeof ALLOWED_IMAGE_EXTENSIONS)[number]
    )
  ) {
    return "Invalid file extension. Only .png, .jpg, .jpeg, .webp, or .avif files are allowed.";
  }
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return "Only PNG, JPEG, WebP, or AVIF images are allowed.";
  }
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    return `File exceeds the ${mb} MB limit.`;
  }
  return null;
}

/**
 * Strictly parses a GitHub repository URL to prevent SSRF.
 */
export function parseGitHubRepoUrl(
  rawUrl: string
): { owner: string; repo: string } | null {
  try {
    const url = new URL(rawUrl.trim());
    if (url.protocol !== "https:") return null;
    if (url.hostname !== "github.com" && url.hostname !== "www.github.com") {
      return null;
    }
    const match = url.pathname.match(
      /^\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/
    );
    if (!match) return null;
    const owner = match[1];
    const repo = match[2];
    if (!owner || !repo || owner === "." || owner === "..") return null;
    return { owner, repo };
  } catch {
    return null;
  }
}
