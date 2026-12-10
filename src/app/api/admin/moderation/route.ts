import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const body = (await request.json()) as {
    projectId?: string;
    action?: "approve" | "reject" | "archive";
    note?: string;
  };

  if (!body.projectId || !body.action) {
    return NextResponse.json({ error: "projectId and action are required." }, { status: 400 });
  }

  const nextStatus =
    body.action === "approve"
      ? "published"
      : body.action === "reject"
        ? "rejected"
        : "archived";

  const { error: updateErr } = await supabase
    .from("projects")
    .update({
      status: nextStatus,
      ...(nextStatus === "published" ? { published_at: new Date().toISOString() } : {}),
    })
    .eq("id", body.projectId);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 400 });
  }

  await supabase.from("moderation_logs").insert({
    project_id: body.projectId,
    moderator_id: user.id,
    action: body.action,
    note: (body.note ?? "").slice(0, 500),
  });

  return NextResponse.json({ status: nextStatus });
}
