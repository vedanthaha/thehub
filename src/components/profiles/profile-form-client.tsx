"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, Upload, AlertCircle, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  MAX_AVATAR_BYTES,
  MAX_COVER_BYTES,
  profileSchema,
  validateImageFile,
} from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { SectionEyebrow } from "@/components/ui/typography";

interface InitialProfileData {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  cover_image_url: string;
  website_url: string;
  github_url: string;
  twitter_url: string;
}

interface ProfileFormClientProps {
  mode: "onboarding" | "settings";
  supabaseConfigured: boolean;
  initialData: InitialProfileData | null;
  nextPath?: string;
}

export function ProfileFormClient({
  mode,
  supabaseConfigured,
  initialData,
  nextPath = "/dashboard",
}: ProfileFormClientProps) {
  const router = useRouter();
  const [username, setUsername] = React.useState(initialData?.username ?? "");
  const [displayName, setDisplayName] = React.useState(initialData?.display_name ?? "");
  const [bio, setBio] = React.useState(initialData?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = React.useState(initialData?.avatar_url ?? "");
  const [coverUrl, setCoverUrl] = React.useState(initialData?.cover_image_url ?? "");
  const [websiteUrl, setWebsiteUrl] = React.useState(initialData?.website_url ?? "");
  const [githubUrl, setGithubUrl] = React.useState(initialData?.github_url ?? "");
  const [twitterUrl, setTwitterUrl] = React.useState(initialData?.twitter_url ?? "");

  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState<"avatar" | "cover" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const handleFileUpload = async (
    file: File,
    kind: "avatar" | "cover"
  ) => {
    setError(null);
    const maxBytes = kind === "avatar" ? MAX_AVATAR_BYTES : MAX_COVER_BYTES;
    const validationError = validateImageFile(file, maxBytes);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!supabaseConfigured || !initialData?.id) {
      setError("Sign in with Supabase configured to upload images.");
      return;
    }

    setUploading(kind);
    try {
      const supabase = createClient();
      const bucket = kind === "avatar" ? "avatars" : "covers";
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${initialData.id}/${kind}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file, { upsert: true });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      if (kind === "avatar") setAvatarUrl(data.publicUrl);
      else setCoverUrl(data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = profileSchema.safeParse({
      username,
      display_name: displayName,
      bio,
      website_url: websiteUrl,
      github_url: githubUrl,
      twitter_url: twitterUrl,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your profile inputs.");
      return;
    }

    if (!supabaseConfigured || !initialData?.id) {
      setError("Supabase credentials are required to persist profile changes.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          username: parsed.data.username,
          display_name: parsed.data.display_name,
          bio: parsed.data.bio,
          avatar_url: avatarUrl || null,
          cover_image_url: coverUrl || null,
          website_url: parsed.data.website_url || null,
          github_url: parsed.data.github_url || null,
          social_links: parsed.data.twitter_url
            ? { twitter: parsed.data.twitter_url }
            : {},
          onboarding_completed_at: new Date().toISOString(),
        })
        .eq("id", initialData.id);

      if (updateError) {
        if (updateError.code === "23505") {
          setError("That username is already taken. Please choose another.");
        } else {
          setError(updateError.message);
        }
        return;
      }

      if (mode === "onboarding") {
        router.push(nextPath);
        router.refresh();
      } else {
        setSuccess("Profile settings saved.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    if (supabaseConfigured && initialData?.id) {
      const supabase = createClient();
      await supabase
        .from("profiles")
        .update({ onboarding_completed_at: new Date().toISOString() })
        .eq("id", initialData.id);
    }
    router.push(nextPath);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="space-y-2 mb-7">
        <SectionEyebrow>
          {mode === "onboarding" ? "Welcome to The Hub" : "Creator Settings"}
        </SectionEyebrow>
        <h1 className="font-display text-[32px] font-bold tracking-[-0.025em] text-[#142D40]">
          {mode === "onboarding"
            ? "Set up your creator profile"
            : "Profile settings"}
        </h1>
        <p className="font-sans text-[15.5px] text-[#5C7487]">
          {mode === "onboarding"
            ? "Customize how your name and projects appear. You can skip this and finish anytime."
            : "Update your public creator identity, bio, and links."}
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="mb-6 rounded-xl border border-[#D6E6F2] bg-[#F5FBFE] p-4 font-sans text-[13.5px] text-[#455E72]">
          <strong className="font-semibold text-[#142D40]">Preview mode:</strong>{" "}
          Supabase environment variables are not configured yet. Form validation works locally; connect Supabase to save profiles.
        </div>
      )}

      <form onSubmit={handleSubmit} className="aero-card rounded-[22px] p-6 sm:p-8 space-y-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-[#E5B8B2] bg-[#FDF0EE] p-3.5 font-sans text-[13.5px] text-[#9A3A2E]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#C6E6C3] bg-[#ECF7EB] p-3.5 font-sans text-[13.5px] text-[#2F6D2A]"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Avatar & Cover Upload */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="block font-sans text-[14px] font-medium text-[#142D40]">
              Avatar
            </span>
            <label className="inline-flex h-10 items-center gap-2 rounded-[9px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[13.5px] font-medium text-[#142D40] hover:bg-[#F5FBFE] cursor-pointer">
              {uploading === "avatar" ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#248DD4]" />
              ) : (
                <Upload className="h-4 w-4 text-[#248DD4]" />
              )}
              <span>{avatarUrl ? "Replace avatar" : "Upload avatar"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, "avatar");
                }}
              />
            </label>
          </div>

          {mode === "settings" && (
            <div className="space-y-2">
              <span className="block font-sans text-[14px] font-medium text-[#142D40]">
                Cover image
              </span>
              <label className="inline-flex h-10 items-center gap-2 rounded-[9px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[13.5px] font-medium text-[#142D40] hover:bg-[#F5FBFE] cursor-pointer">
                {uploading === "cover" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#248DD4]" />
                ) : (
                  <Upload className="h-4 w-4 text-[#248DD4]" />
                )}
                <span>{coverUrl ? "Replace cover" : "Upload cover"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file, "cover");
                  }}
                />
              </label>
            </div>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="profile-username" className="block font-sans text-[14px] font-medium text-[#142D40]">
              Username
            </label>
            <input
              id="profile-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="mayalin"
              className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-mono text-[14px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-display-name" className="block font-sans text-[14px] font-medium text-[#142D40]">
              Display name
            </label>
            <input
              id="profile-display-name"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Maya Lin"
              className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-bio" className="block font-sans text-[14px] font-medium text-[#142D40]">
            Short bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell the community what you build..."
            className="w-full rounded-[10px] border border-[#D6E6F2] bg-white p-3.5 font-sans text-[14.5px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="profile-website" className="block font-sans text-[14px] font-medium text-[#142D40]">
              Personal website
            </label>
            <input
              id="profile-website"
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://yoursite.dev"
              className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-github" className="block font-sans text-[14px] font-medium text-[#142D40]">
              GitHub profile
            </label>
            <input
              id="profile-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-twitter" className="block font-sans text-[14px] font-medium text-[#142D40]">
            Social link (X / Mastodon / Bluesky)
          </label>
          <input
            id="profile-twitter"
            type="url"
            value={twitterUrl}
            onChange={(e) => setTwitterUrl(e.target.value)}
            placeholder="https://bsky.app/profile/..."
            className="h-10.5 w-full rounded-[10px] border border-[#D6E6F2] bg-white px-3.5 font-sans text-[14px] text-[#142D40] focus:border-[#248DD4] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D6E6F2] pt-5">
          {mode === "onboarding" ? (
            <button
              type="button"
              onClick={handleSkip}
              className="font-sans text-[14px] font-medium text-[#5C7487] hover:text-[#142D40] cursor-pointer"
            >
              Skip for now
            </button>
          ) : (
            <Link
              href={username ? `/u/${username}` : "/dashboard"}
              className="font-sans text-[14px] font-medium text-[#248DD4] hover:underline"
            >
              View public profile →
            </Link>
          )}

          <Button type="submit" variant="primary" size="md" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : mode === "onboarding" ? (
              <>
                Complete setup
                <ArrowRight className="h-4 w-4" />
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
