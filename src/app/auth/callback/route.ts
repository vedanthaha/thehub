import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorDesc =
    searchParams.get("error_description") ?? searchParams.get("error");
  const rawNext = searchParams.get("next") ?? "/dashboard";

  // Prevent open redirects by strictly requiring a relative path
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";

  if (errorDesc) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", errorDesc);
    return NextResponse.redirect(loginUrl);
  }

  if (!isSupabaseServerConfigured() || !code) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", "Authentication was cancelled or missing code.");
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set("error", error.message);
    return NextResponse.redirect(loginUrl);
  }

  // Check if first-time user needs optional onboarding
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profile && !profile.onboarding_completed_at) {
      const onboardingUrl = new URL("/onboarding", origin);
      onboardingUrl.searchParams.set("next", safeNext);
      return NextResponse.redirect(onboardingUrl);
    }
  }

  return NextResponse.redirect(new URL(safeNext, origin));
}
