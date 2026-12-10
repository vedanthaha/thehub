import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured. Demo mode interactions are local only." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`interact:${user.id}:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429 }
    );
  }

  const body = (await request.json()) as {
    action?: "like" | "bookmark" | "report";
    reason?: string;
    details?: string;
  };

  if (body.action === "like" || body.action === "bookmark") {
    const table = body.action === "like" ? "likes" : "bookmarks";
    const { data: existing } = await supabase
      .from(table)
      .select("id")
      .eq("user_id", user.id)
      .eq("project_id", projectId)
      .maybeSingle();

    if (existing) {
      await supabase.from(table).delete().eq("id", existing.id);
      return NextResponse.json({ active: false });
    }

    const { error } = await supabase
      .from(table)
      .insert({ user_id: user.id, project_id: projectId });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ active: true });
  }

  if (body.action === "report") {
    const reason = (body.reason ?? "").trim();
    if (!reason) {
      return NextResponse.json({ error: "Report reason is required." }, { status: 400 });
    }
    const { error } = await supabase.from("reports").insert({
      reporter_id: user.id,
      project_id: projectId,
      reason: reason.slice(0, 120),
      details: (body.details ?? "").slice(0, 1000),
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ reported: true });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}
