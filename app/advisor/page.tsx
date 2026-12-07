import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdvisorPage() {
  const supabase = supabaseServer();
  const { data: cases } = await supabase
    .from("cases")
    .select("code, created_at, status")
    .order("created_at", { ascending: false });

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>Fälle</h1>
      <p style={{ color: "#cdbfd7", fontSize: 14, marginBottom: 24 }}>
        Codes und Zeitpunkt sind sichtbar, Name und E-Mail erst nach dem Öffnen. Die volle Beratersicht
        mit Rechner, Elementen und Aktionsplan liegt unter{" "}
        <code>berater.html</code>.
      </p>
      {!cases?.length && <p style={{ color: "#cdbfd7" }}>Keine Fälle.</p>}
      <div style={{ display: "grid", gap: 10 }}>
        {cases?.map((c) => (
          <a
            key={c.code}
            href={`/berater.html?code=${c.code}`}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 18px",
              borderRadius: 14,
              border: "1px solid #3e2b47",
              background: "#26172c",
              color: "#fff",
              textDecoration: "none",
            }}
          >
            <span style={{ fontFamily: "monospace", fontWeight: 600, letterSpacing: 1 }}>{c.code}</span>
            <span style={{ fontSize: 13, color: "#cdbfd7" }}>
              {new Date(c.created_at).toLocaleString("de-DE")}
            </span>
            <span style={{ fontSize: 13, color: "#cdbfd7" }}>{c.status}</span>
          </a>
        ))}
      </div>
    </main>
  );
}
