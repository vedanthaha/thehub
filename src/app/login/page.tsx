import type { Metadata } from "next";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { LoginClient } from "@/components/auth/login-client";

export const metadata: Metadata = {
  title: "Sign in — The Hub",
  description: "Sign in to publish projects, manage releases, and bookmark software on The Hub.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseServerConfigured();
  let existingEmail: string | null = null;

  if (configured) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      existingEmail = user?.email ?? null;
    } catch {
      existingEmail = null;
    }
  }

  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/dashboard";

  return (
    <LoginClient
      supabaseConfigured={configured}
      existingEmail={existingEmail}
      initialError={params.error ?? null}
      nextPath={nextPath}
    />
  );
}
