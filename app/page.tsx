export default function LandingPage() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "64px 24px" }}>
      <p style={{ textTransform: "uppercase", letterSpacing: ".08em", fontSize: 13, color: "#cdbfd7" }}>
        CrossBorder NestEgg
      </p>
      <h1 style={{ fontSize: 36, lineHeight: 1.2, margin: "12px 0 20px" }}>
        US-Bürger in Deutschland: Private Altersvorsorge ist oft möglich &mdash; auch mit zwei
        Steuersystemen.
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: "#cdbfd7" }}>
        Ein kurzer Selbsttest zeigt, ob und wie IRA, Roth IRA und weitere Bausteine für Ihre Situation
        infrage kommen &mdash; mit einer Beispielrechnung für Ihre mögliche Zusatzrente.
      </p>
      <a
        href="/test.html"
        style={{
          display: "inline-block",
          marginTop: 28,
          padding: "14px 28px",
          borderRadius: 999,
          background: "#ff8fa3",
          color: "#2a1118",
          fontWeight: 600,
          textDecoration: "none",
        }}
      >
        Selbsttest starten
      </a>
      <p style={{ marginTop: 48, fontSize: 13, color: "#8f7aa8" }}>
        <a href="/login" style={{ color: "inherit" }}>
          Berater-Login
        </a>
      </p>
    </main>
  );
}
