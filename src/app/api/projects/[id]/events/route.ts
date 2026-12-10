import { NextResponse, type NextRequest } from "next/server";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;

  if (!UUID_REGEX.test(projectId)) {
    return NextResponse.json({ recorded: false, reason: "demo" });
  }

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ recorded: false });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`events:${ip}:${projectId}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    eventType?: "view" | "download_click";
  };

  if (body.eventType !== "view" && body.eventType !== "download_click") {
    return NextResponse.json({ error: "Invalid event type." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("project_events").insert({
    project_id: projectId,
    event_type: body.eventType,
    actor_id: user?.id ?? null,
  });

  if (error) {
    return NextResponse.json({ recorded: false });
  }

  return NextResponse.json({ recorded: true });
}
