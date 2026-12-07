import { Suspense } from "react";
import UpdatePasswordForm from "./update-password-form";

export default function UpdatePasswordPage() {
  return (
    <main style={{ maxWidth: 360, margin: "80px auto", padding: "0 24px" }}>
      <h1 style={{ fontSize: 22, marginBottom: 24 }}>Passwort setzen</h1>
      <Suspense fallback={<p style={{ color: "#cdbfd7" }}>Lädt…</p>}>
        <UpdatePasswordForm />
      </Suspense>
    </main>
  );
}
