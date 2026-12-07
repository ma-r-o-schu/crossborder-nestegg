import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase/server";

// Vercel Cron calls this daily (see vercel.json). Deletes cases - and, via the
// foreign-key cascade, their contacts and access_log rows - older than 365
// days, regardless of status. Protected by a shared secret so it can't be
// triggered by anyone who finds the URL.
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = supabaseService();
  const cutoff = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase.from("cases").delete().lt("created_at", cutoff).select("code");

  if (error) return NextResponse.json({ error: "db error" }, { status: 500 });
  return NextResponse.json({ deleted: data?.length ?? 0 });
}
