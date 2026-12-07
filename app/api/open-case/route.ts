import { NextResponse } from "next/server";
import { supabaseServer, supabaseService } from "@/lib/supabase/server";

// The one code path that is allowed to join cases + contacts. Runs under the
// service-role key (so it can read contacts, which has no RLS select policy
// for anyone), but only after confirming there is a signed-in advisor, and it
// writes an access_log row before returning data - so "only recognisable on
// opening" is an audited action, not just a UI convention.
export async function GET(req: Request) {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const code = (searchParams.get("code") || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "missing code" }, { status: 400 });

  const service = supabaseService();
  const { data: caseRow, error: caseError } = await service
    .from("cases")
    .select("*")
    .eq("code", code)
    .single();
  if (caseError || !caseRow) return NextResponse.json({ error: "not found" }, { status: 404 });

  const { data: contactRow } = await service
    .from("contacts")
    .select("*")
    .eq("code", code)
    .single();

  await service.from("access_log").insert({ code, advisor_id: user.id });
  if (caseRow.status === "neu") {
    await service.from("cases").update({ status: "in_bearbeitung" }).eq("code", code);
  }

  return NextResponse.json({
    code,
    at: caseRow.created_at,
    lang: caseRow.lang,
    fx: caseRow.fx,
    a: caseRow.answers,
    cs: caseRow.calc_state,
    contact: contactRow
      ? { name: contactRow.name, mail: contactRow.email, tel: contactRow.phone, frage: contactRow.message }
      : null,
  });
}
