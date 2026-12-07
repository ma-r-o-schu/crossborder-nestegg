import { NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase/server";
import { generateCaseCode } from "@/lib/code";

// Public endpoint used by /test.html's submit button. Writes to both tables
// via the service-role client (the anon key's RLS only allows inserts, which
// would work too, but the service key lets us retry on a code collision
// without a second round trip).
export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const { lang, fx, contact, a, cs } = body || {};
  if (!contact?.name || !contact?.mail || !a) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }

  const supabase = supabaseService();

  let code = generateCaseCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await supabase
      .from("cases")
      .insert({ code, answers: a, calc_state: cs ?? null, lang: lang ?? "de", fx: fx ?? null });
    if (!error) break;
    if (error.code === "23505") {
      code = generateCaseCode();
      continue;
    }
    return NextResponse.json({ error: "db error" }, { status: 500 });
  }

  const { error: contactError } = await supabase.from("contacts").insert({
    code,
    name: contact.name,
    email: contact.mail,
    phone: contact.tel || null,
    message: contact.frage || null,
  });
  if (contactError) {
    // Roll back the orphaned case row rather than leaving content without a
    // reachable contact - this would be more than an edge case for an advisor.
    await supabase.from("cases").delete().eq("code", code);
    return NextResponse.json({ error: "db error" }, { status: 500 });
  }

  return NextResponse.json({ code });
}
