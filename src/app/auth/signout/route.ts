import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (isSupabaseServerConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
