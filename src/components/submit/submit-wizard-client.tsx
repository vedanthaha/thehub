"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Github,
  Loader2,
  AlertCircle,
  Check,
  ArrowRight,
  ArrowLeft,
  Upload,
  Save,
  Send,
} from "lucide-react";
import { CATEGORIES } from "@/data/projects";
import { createClient } from "@/lib/supabase/client";
import {
  isValidHttpUrl,
  MAX_PROJECT_MEDIA_BYTES,
  validateImageFile,
} from "@/lib/validation";
import { Platform, PricingModel } from "@/types/hub";
import { Button } from "@/components/ui/button";
import { SectionEyebrow } from "@/components/ui/typography";
import { SafeMarkdown } from "@/components/ui/safe-markdown";
import { cn } from "@/lib/utils";

const STEPS = [
  "Repository",
  "Presentation",
  "Information",
  "Releases & links",
  "Review",
] as const;

const PLATFORMS: Platform[] = [
  "macOS",
  "Windows",
  "Linux",
  "Web",
  "CLI",
  "iOS",
  "Android",
  "Extension",
];

const PRICING_OPTIONS: PricingModel[] = [
  "Open Source",
  "Free",
  "Freemium",
  "Paid",
  "Experimental",
];

export interface DraftInitialData {
  id?: string;
  name: string;
  tagline: string;
  description: string;
  long_description: string;
  category_slug: string;
  tags: string;
  technologies: string;
  platforms: Platform[];
  pricing: PricingModel;
  license: string;
  language: string;
  version: string;
  github_url: string;
  github_repo_id: number | null;
  github_stars: number | null;
  forks: number | null;
  website_url: string;
  docs_url: string;
  demo_url: string;
  cover_image_url: string;
}

interface SubmitWizardProps {
  supabaseConfigured: boolean;
  userId: string | null;
  initialDraft?: DraftInitialData | null;
  initialStep?: number;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function SubmitWizardClient({
  supabaseConfigured,
  userId,
  initialDraft,
  initialStep = 0,
}: SubmitWizardProps) {
  const router = useRouter();
  const [step, setStep] = React.useState(initialStep);
  const [githubInput, setGithubInput] = React.useState(initialDraft?.github_url ?? "");
  const [importing, setImporting] = React.useState(false);
  const [importSuccess, setImportSuccess] = React.useState(false);

  const [draftId, setDraftId] = React.useState<string | undefined>(initialDraft?.id);
  const [name, setName] = React.useState(initialDraft?.name ?? "");
  const [tagline, setTagline] = React.useState(initialDraft?.tagline ?? "");
  const [description, setDescription] = React.useState(initialDraft?.description ?? "");
  const [longDescription, setLongDescription] = React.useState(
    initialDraft?.long_description ?? ""
  );
  const [categorySlug, setCategorySlug] = React.useState(
    initialDraft?.category_slug ?? "developer-tools"
  );
  const [tags, setTags] = React.useState(initialDraft?.tags ?? "");
  const [technologies, setTechnologies] = React.useState(initialDraft?.technologies ?? "");
  const [platforms, setPlatforms] = React.useState<Platform[]>(
    initialDraft?.platforms ?? ["Web"]
  );
  const [pricing, setPricing] = React.useState<PricingModel>(
    initialDraft?.pricing ?? "Open Source"
  );
  const [license, setLicense] = React.useState(initialDraft?.license ?? "");
  const [language, setLanguage] = React.useState(initialDraft?.language ?? "");
  const [version, setVersion] = React.useState(initialDraft?.version ?? "v0.1.0");
  const [githubRepoId, setGithubRepoId] = React.useState<number | null>(
    initialDraft?.github_repo_id ?? null
  );
  const [githubStars, setGithubStars] = React.useState<number | null>(
    initialDraft?.github_stars ?? null
  );
  const [forks, setForks] = React.useState<number | null>(initialDraft?.forks ?? null);
  const [websiteUrl, setWebsiteUrl] = React.useState(initialDraft?.website_url ?? "");
  const [docsUrl, setDocsUrl] = React.useState(initialDraft?.docs_url ?? "");
  const [demoUrl, setDemoUrl] = React.useState(initialDraft?.demo_url ?? "");
  const [coverUrl, setCoverUrl] = React.useState(initialDraft?.cover_image_url ?? "");
  const [releaseNotes, setReleaseNotes] = React.useState("");

  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const handleImportGitHub = async () => {
    setError(null);
    setImportSuccess(false);
    if (!githubInput.trim()) {
      setError("Enter a GitHub repository URL to import.");
      return;
    }

    setImporting(true);
    try {
      const res = await fetch("/api/github/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: githubInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to import repository.");
        return;
      }

      if (data.name && !name) setName(data.name);
      if (data.description && !tagline) setTagline(data.description.slice(0, 160));
      if (data.description && !description) setDescription(data.description);
      if (data.readme && !longDescription) setLongDescription(data.readme);
      if (data.language) setLanguage(data.language);
      if (data.license) setLicense(data.license);
      if (data.homepageUrl && !websiteUrl) setWebsiteUrl(data.homepageUrl);
      if (Array.isArray(data.topics) && data.topics.length > 0 && !tags) {
        setTags(data.topics.join(", "));
      }
      setGithubRepoId(data.repositoryId ?? null);
      setGithubStars(typeof data.stars === "number" ? data.stars : null);
      setForks(typeof data.forks === "number" ? data.forks : null);

      if (data.latestRelease?.version) {
        setVersion(data.latestRelease.version);
        if (data.latestRelease.notes) setReleaseNotes(data.latestRelease.notes);
      }

      setImportSuccess(true);
    } catch {
      setError("Network error while importing from GitHub.");
    } finally {
      setImporting(false);
    }
  };

  const handleCoverUpload = async (file: File) => {
    setError(null);
    const validationErr = validateImageFile(file, MAX_PROJECT_MEDIA_BYTES);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    if (!supabaseConfigured || !userId) {
      setError("Sign in with Supabase configured to upload project screenshots.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${userId}/cover-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("project-media")
        .upload(path, file, { upsert: true });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data } = await supabase.storage
        .from("project-media")
        .createSignedUrl(path, 60 * 60 * 24);
      if (data?.signedUrl) setCoverUrl(data.signedUrl);
    } finally {
      setUploading(false);
    }
  };

  const togglePlatform = (platform: Platform) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const persistProject = async (targetStatus: "draft" | "pending_review" | "published") => {
    setError(null);
    setStatusMessage(null);

    if (name.trim().length < 2) {
      setError("Project name must be at least 2 characters.");
      return;
    }

    if (
      !isValidHttpUrl(websiteUrl) ||
      !isValidHttpUrl(docsUrl) ||
      !isValidHttpUrl(demoUrl) ||
      !isValidHttpUrl(githubInput)
    ) {
      setError("All external URLs must start with https:// or http://.");
      return;
    }

    if (!supabaseConfigured || !userId) {
      setError(
        "Supabase credentials are required to save drafts or publish projects."
      );
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data: catRow } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", categorySlug)
        .maybeSingle();

      const baseSlug = slugify(name) || "project";
      const finalSlug = draftId
        ? undefined
        : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

      const payload = {
        owner_id: userId,
        ...(finalSlug ? { slug: finalSlug } : {}),
        name: name.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        long_description: longDescription,
        category_id: catRow?.id ?? null,
        platforms,
        technologies: technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        pricing,
        license: license.trim() || null,
        language: language.trim() || null,
        version: version.trim() || "v0.1.0",
        github_url: githubInput.trim() || null,
        github_repo_id: githubRepoId,
        github_stars: githubStars,
        forks,
        website_url: websiteUrl.trim() || null,
        docs_url: docsUrl.trim() || null,
        demo_url: demoUrl.trim() || null,
        cover_image_url: coverUrl || null,
        status: targetStatus,
        published_at: targetStatus === "published" ? new Date().toISOString() : null,
      };

      if (draftId) {
        const { error: upErr } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", draftId)
          .eq("owner_id", userId);
        if (upErr) {
          setError(upErr.message);
          return;
        }
      } else {
        const { data: inserted, error: insErr } = await supabase
          .from("projects")
          .insert(payload)
          .select("id")
          .single();
        if (insErr) {
          setError(insErr.message);
          return;
        }
        setDraftId(inserted.id);
      }

      if (targetStatus === "draft") {
        setStatusMessage("Draft saved to your Creator Studio.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="space-y-2 mb-8">
        <SectionEyebrow>Publishing Flow</SectionEyebrow>
        <h1 className="font-display text-[32px] font-bold tracking-[-0.025em] text-[#142D40] sm:text-[40px]">
          Publish your project
        </h1>
        <p className="font-sans text-[16px] text-[#5C7487]">
          Import metadata from GitHub or enter details manually. Save drafts anytime.
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="mb-6 rounded-xl border border-[#D6E6F2] bg-[#F5FBFE] p-4 font-sans text-[13.5px] text-[#455E72]">
          <strong className="font-semibold text-[#142D40]">Preview mode:</strong>{" "}
          GitHub repository import works live via <code className="font-mono text-[12px]">/api/github/import</code>. Connect Supabase to persist drafts and publish projects.
        </div>
      )}

      {/* Stepper */}
      <nav aria-label="Submission steps" className="mb-8 flex flex-wrap gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={cn(
              "inline-flex items-center gap-2 rounded-[9px] border px-3.5 py-2 font-sans text-[13.5px] font-medium transition-colors cursor-pointer",
              idx === step
                ? "border-[#248DD4] bg-[#248DD4] text-white"
                : idx < step
                  ? "border-[#C6E6C3] bg-[#ECF7EB] text-[#2F6D2A]"
                  : "border-[#D6E6F2] bg-white/80 text-[#5C7487] hover:text-[#142D40]"
            )}
          >
            <span className="font-mono text-[12px]">0{idx + 1}</span>
            {label}
          </button>
        ))}
      </nav>

      <div className="aero-card rounded-[22px] p-6 sm:p-8 space-y-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#E5B8B2] bg-[#FDF0EE] p-3.5 font-sans text-[13.5px] text-[#9A3A2E]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#C6E6C3] bg-[#ECF7EB] p-3.5 font-sans text-[13.5px] text-[#2F6D2A]"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Step 1: Repository */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-[22px] font-bold text-[#142D40]">
                Import from GitHub or start manually
              </h2>
              <p className="mt-1 font-sans text-[14.5px] text-[#5C7487]">
                Paste a public <code className="font-mono text-[13px]">github.com/owner/repo</code> URL to prefill metadata, README, topics, and latest release.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#5C7487]" />
                <input
                  type="url"
                  value={githubInput}
                  onChange={(e) => setGithubInput(e.target.value)}
                  placeholder="https://github.com/owner/repository"
                  className="h-11 w-full rounded-[10px] border border-[#D6E6F2] bg-white pl-10 pr-4 font-mono text-[13.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
                />
              </div>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleImportGitHub}
                disabled={importing}
              >
                {importing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Importing...
                  </>
                ) : (
                  "Import Repository"
                )}
              </Button>
            </div>

            {importSuccess && (
              <div className="rounded-xl border border-[#C6E6C3] bg-[#ECF7EB] p-3.5 font-sans text-[13.5px] text-[#2F6D2A]">
                Imported metadata for <strong>{name || "repository"}</strong>. You can edit every field in the next steps.
              </div>
            )}
          </div>
        )}

        {/* Step 2: Presentation */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-[22px] font-bold text-[#142D40]">
                Visual presentation
              </h2>
              <p className="mt-1 font-sans text-[14.5px] text-[#5C7487]">
                Upload a cover screenshot or link a live demo URL. Unpublished project media stays private.
              </p>
            </div>

            <div className="space-y-2">
              <span className="block font-sans text-[14px] font-medium text-[#142D40]">
                Cover screenshot (PNG, JPEG, WebP, AVIF · max 10 MB)
              </span>
              <label className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#B7D4E6] bg-[#F5FBFE] p-8 text-center cursor-pointer hover:bg-[#EDF7FC]">
                {uploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-[#248DD4]" />
                ) : (
                  <Upload className="h-6 w-6 text-[#248DD4]" />
                )}
                <span className="mt-2 font-sans text-[14px] font-medium text-[#142D40]">
                  {coverUrl ? "Replace cover screenshot" : "Choose a screenshot to upload"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleCoverUpload(file);
                  }}
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="submit-demo-url" className="block font-sans text-[14px] font-medium text-[#142D40]">
                Interactive demo or video URL (optional)
              </label>
              <input
                id="submit-demo-url"
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://demo.yourapp.dev"
                className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40]"
              />
            </div>
          </div>
        )}

        {/* Step 3: Information */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-display text-[22px] font-bold text-[#142D40]">
              Project details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="submit-name" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Project name
                </label>
                <input
                  id="submit-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Lumen Audio Lab"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14.5px] text-[#142D40]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="submit-category" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Category
                </label>
                <select
                  id="submit-category"
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3 font-sans text-[14px] text-[#142D40]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="submit-tagline" className="block font-sans text-[14px] font-medium text-[#142D40]">
                Short tagline
              </label>
              <input
                id="submit-tagline"
                type="text"
                maxLength={180}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="One-line summary of what your software does"
                className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14.5px] text-[#142D40]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="submit-desc" className="block font-sans text-[14px] font-medium text-[#142D40]">
                Description
              </label>
              <textarea
                id="submit-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe who it's for and why you built it..."
                className="w-full rounded-[10px] border border-[#D6E6F2] bg-white p-3.5 font-sans text-[14.5px] text-[#142D40]"
              />
            </div>

            <div className="space-y-2">
              <span className="block font-sans text-[14px] font-medium text-[#142D40]">
                Supported platforms
              </span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const active = platforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={cn(
                        "rounded-[8px] border px-3 py-1.5 font-sans text-[13.5px] font-medium cursor-pointer",
                        active
                          ? "border-[#248DD4] bg-[#E8F4FB] text-[#1B6CA8]"
                          : "border-[#D6E6F2] bg-white text-[#5C7487]"
                      )}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="submit-pricing" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Pricing
                </label>
                <select
                  id="submit-pricing"
                  value={pricing}
                  onChange={(e) => setPricing(e.target.value as PricingModel)}
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3 font-sans text-[14px] text-[#142D40]"
                >
                  {PRICING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="submit-license" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  License
                </label>
                <input
                  id="submit-license"
                  type="text"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  placeholder="MIT"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-mono text-[13.5px] text-[#142D40]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="submit-tech" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Technologies
                </label>
                <input
                  id="submit-tech"
                  type="text"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  placeholder="Rust, WebGPU"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Releases & Links */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-display text-[22px] font-bold text-[#142D40]">
              Releases &amp; external links
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="submit-website" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Official website
                </label>
                <input
                  id="submit-website"
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yourapp.dev"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="submit-docs" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Documentation URL
                </label>
                <input
                  id="submit-docs"
                  type="url"
                  value={docsUrl}
                  onChange={(e) => setDocsUrl(e.target.value)}
                  placeholder="https://docs.yourapp.dev"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="submit-version" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Latest version
                </label>
                <input
                  id="submit-version"
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="v1.0.0"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-mono text-[13.5px] text-[#142D40]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="submit-tags" className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Tags (comma-separated)
                </label>
                <input
                  id="submit-tags"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="cli, rust, performance"
                  className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40]"
                />
              </div>
            </div>

            {releaseNotes && (
              <div className="space-y-1.5">
                <span className="block font-sans text-[14px] font-medium text-[#142D40]">
                  Imported release notes
                </span>
                <div className="rounded-xl border border-[#D6E6F2] bg-[#F5FBFE] p-4 max-h-48 overflow-y-auto">
                  <SafeMarkdown content={releaseNotes} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 5: Review & Publish */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[22px] font-bold text-[#142D40]">
                Review before publishing
              </h2>
              <p className="mt-1 font-sans text-[14.5px] text-[#5C7487]">
                Preview how your listing will appear on The Hub. Save as a draft or publish when ready.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D6E6F2] bg-[#F8FBFE] p-5 space-y-3">
              <p className="font-sans text-[13px] font-medium text-[#248DD4]">
                {CATEGORIES.find((c) => c.slug === categorySlug)?.name ?? categorySlug}
              </p>
              <h3 className="font-display text-[24px] font-bold text-[#142D40]">
                {name || "Untitled Project"}
              </h3>
              <p className="font-sans text-[16px] text-[#455E72]">
                {tagline || "No tagline provided yet."}
              </p>
              <p className="font-sans text-[14px] text-[#5C7487]">
                {platforms.join(" · ")} · {pricing}
                {license ? ` · ${license}` : ""} ·{" "}
                <span className="font-mono">{version}</span>
              </p>
              {description && (
                <p className="pt-2 border-t border-[#D6E6F2] font-sans text-[15px] text-[#142D40]/90">
                  {description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={saving}
                onClick={() => persistProject("draft")}
              >
                <Save className="h-4 w-4" />
                Save Draft
              </Button>
              <Button
                type="button"
                variant="glass"
                size="md"
                disabled={saving}
                onClick={() => persistProject("pending_review")}
              >
                Submit for Review
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={saving}
                onClick={() => persistProject("published")}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Publish Project
              </Button>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="flex items-center justify-between border-t border-[#D6E6F2] pt-5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          {step < STEPS.length - 1 && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
