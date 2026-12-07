"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError("Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.");
      return;
    }
    router.push(params.get("next") || "/advisor");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
      <label style={{ display: "grid", gap: 6, fontSize: 14 }}>
        E-Mail
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
      </label>
      <label style={{ display: "grid", gap: 6, fontSize: 14 }}>
        Passwort
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />
      </label>
      {error && <p style={{ color: "#ffc27a", fontSize: 13 }}>{error}</p>}
      <button
        type="submit"
        disabled={loading}
        style={{
          marginTop: 8,
          padding: "12px 20px",
          borderRadius: 10,
          border: "none",
          background: "#ff8fa3",
          color: "#2a1118",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {loading ? "Bitte warten…" : "Anmelden"}
      </button>
    </form>
  );
}

const inputStyle: React.CSSProperties = {
  minHeight: 44,
  padding: "0 12px",
  borderRadius: 10,
  border: "1px solid #3e2b47",
  background: "#2f1d36",
  color: "#fff",
  fontSize: 15,
};
