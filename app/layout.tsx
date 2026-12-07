import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CrossBorder NestEgg",
  description: "US-Vorsorge-Check für US-Bürger in Deutschland",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#1a0f1f", color: "#fff" }}>
        {children}
      </body>
    </html>
  );
}
