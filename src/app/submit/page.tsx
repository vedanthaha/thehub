import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  DraftInitialData,
  SubmitWizardClient,
} from "@/components/submit/submit-wizard-client";
import { Platform, PricingModel } from "@/types/hub";

export const metadata: Metadata = {
  title: "Publish a Project — The Hub",
  description: "Import a GitHub repository or submit your software to The Hub.",
};

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ draft?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseServerConfigured();
  let userId: string | null = null;
  let initialDraft: DraftInitialData | null = null;

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login?next=/submit");
    }

    userId = user.id;

    if (params.draft) {
      const { data: draft } = await supabase
        .from("projects")
        .select("*, categories(slug)")
        .eq("id", params.draft)
        .eq("owner_id", user.id)
        .maybeSingle();

      if (draft) {
        initialDraft = {
          id: draft.id,
          name: draft.name,
          tagline: draft.tagline,
          description: draft.description,
          long_description: draft.long_description,
          category_slug:
            (draft.categories as { slug?: string } | null)?.slug ?? "developer-tools",
          tags: "",
          technologies: Array.isArray(draft.technologies)
            ? draft.technologies.join(", ")
            : "",
          platforms: (draft.platforms ?? ["Web"]) as Platform[],
          pricing: (draft.pricing ?? "Open Source") as PricingModel,
          license: draft.license ?? "",
          language: draft.language ?? "",
          version: draft.version ?? "v0.1.0",
          github_url: draft.github_url ?? "",
          github_repo_id: draft.github_repo_id ?? null,
          github_stars: draft.github_stars ?? null,
          forks: draft.forks ?? null,
          website_url: draft.website_url ?? "",
          docs_url: draft.docs_url ?? "",
          demo_url: draft.demo_url ?? "",
          cover_image_url: draft.cover_image_url ?? "",
        };
      }
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <SubmitWizardClient
          supabaseConfigured={configured}
          userId={userId}
          initialDraft={initialDraft}
          initialStep={params.mode === "manual" && !initialDraft ? 2 : 0}
        />
      </main>
      <Footer />
    </div>
  );
}
