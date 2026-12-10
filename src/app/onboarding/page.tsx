import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProfileFormClient } from "@/components/profiles/profile-form-client";

export const metadata: Metadata = {
  title: "Creator Onboarding — The Hub",
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseServerConfigured();
  let initialData = null;

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login?next=/onboarding");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    const meta = user.user_metadata ?? {};
    initialData = {
      id: user.id,
      username: profile?.username ?? "",
      display_name:
        profile?.display_name || meta.full_name || meta.name || meta.user_name || "",
      bio: profile?.bio ?? "",
      avatar_url: profile?.avatar_url || meta.avatar_url || meta.picture || "",
      cover_image_url: profile?.cover_image_url ?? "",
      website_url: profile?.website_url ?? "",
      github_url: profile?.github_url ?? "",
      twitter_url: profile?.social_links?.twitter ?? "",
    };
  }

  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <ProfileFormClient
          mode="onboarding"
          supabaseConfigured={configured}
          initialData={initialData}
          nextPath={nextPath}
        />
      </main>
      <Footer />
    </div>
  );
}
