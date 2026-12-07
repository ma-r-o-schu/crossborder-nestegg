import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Advisor-only (enforced by middleware.ts). Returns codes, timestamps and
// status - deliberately never contact data, so a glance at the list can't
// leak who's behind a case before someone actively opens it.
export async function GET() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("cases")
    .select("code, created_at, status")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "db error" }, { status: 500 });
  return NextResponse.json({ cases: data });
}
