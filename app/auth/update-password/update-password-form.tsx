"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

// Lands here from a Supabase invite or password-recovery email. The browser
// client's detectSessionInUrl picks up the access token from the URL hash on
// mount and establishes a session - we just wait for that, then let the
// advisor pick their own password via supabase.auth.updateUser (never one we
// generate or see).
export default function UpdatePasswordForm() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("error=")) {
      const params = new URLSearchParams(hash.slice(1));
      setSessionError(
        params.get("error_description")?.replace(/\+/g, " ") ||
          "Der Link ist ungültig oder abgelaufen."
      );
      setReady(true);
      return;
    }
    const supabase = supabaseBrowser();
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        setSessionError(
          "Kein gültiger Link gefunden. Bitte den Link aus der E-Mail erneut öffnen, oder eine neue Einladung anfordern."
        );
      }
      setReady(true);
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Mindestens 8 Zeichen.");
      return;
    }
    if (password !== confirm) {
      setError("Die beiden Eingaben stimmen nicht überein.");
      return;
    }
    setLoading(true);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError("Passwort konnte nicht gesetzt werden: " + error.message);
      return;
    }
    setDone(true);
    setTimeout(() => {
      router.push("/advisor");
      router.refresh();
    }, 1200);
  }

  if (!ready) return <p style={{ color: "#cdbfd7" }}>Lädt…</p>;

  if (sessionError) {
    return (
      <div>
        <p style={{ color: "#ffc27a", marginBottom: 16 }}>{sessionError}</p>
        <a href="/login" style={{ color: "#ff8fa3" }}>
          Zum Login
        </a>
      </div>
    );
  }

  if (done) {
    return <p style={{ color: "#8fe3a8" }}>Passwort gesetzt. Du wirst weitergeleitet …</p>;
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
      <label style={{ display: "grid", gap: 6, fontSize: 14 }}>
        Neues Passwort
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />
      </label>
      <label style={{ display: "grid", gap: 6, fontSize: 14 }}>
        Wiederholen
        <input
          type="password"
          required
          minLength={8}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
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
        {loading ? "Bitte warten…" : "Passwort setzen"}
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
