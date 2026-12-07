# crossborder-nestegg

US-Vorsorge-Check für US-Bürger in Deutschland: Landingpage mit Selbsttest für
Interessenten, Login-geschützte Beratersicht mit Fallverwaltung.

## Architektur

- **Next.js (App Router)**, deployt auf **Vercel**.
- **Supabase** (Postgres + Auth), Region **Frankfurt (eu-central-1)**.
- Selbsttest (`public/test.html`) und Beratersicht (`public/berater.html`) sind
  die bestehenden, bereits getesteten Single-File-Apps (Rechner-Engine, FEIE/
  FTC/PFIC/FBAR/IRA-Logik etc.) – unverändert bis auf den Absende- bzw.
  Einlese-Pfad, der jetzt gegen die API-Routen statt gegen eine vorbereitete
  E-Mail arbeitet.
- **Pseudonymisierung**: `cases` (Fallinhalt) und `contacts` (Name/E-Mail)
  sind getrennte Tabellen, verbunden nur über den Fall-Code. Row-Level-Security
  lässt die Landingpage nur einfügen, eingeloggte Berater sehen `cases` (ohne
  Kontaktdaten). Das Zusammenführen passiert ausschließlich serverseitig in
  `/api/open-case`, mit Service-Role-Key und einem Eintrag in `access_log` pro
  Zugriff – "erst bei Bearbeitung erkennbar" ist damit eine protokollierte
  Aktion, keine reine UI-Konvention.

  **Wichtig**: pseudonymisierte Daten bleiben personenbezogene Daten im Sinne
  der DSGVO (Art. 4 Nr. 5) – die Trennung reduziert das Risiko bei einem
  Datenleck, hebt aber keine Pflichten auf (Auskunft, Löschung, etc. gelten
  weiterhin für den Gesamtfall).

- **Aufbewahrung**: 365 Tage ab Eingang, danach löscht ein täglicher Vercel-
  Cron-Job (`/api/cron/cleanup`, siehe `vercel.json`) Fall samt Kontakt und
  Zugriffsprotokoll automatisch (Cascade-Delete).
- **MVP-Annahme**: ein gemeinsamer Berater-Login reicht für den Start; das
  Schema ist aber bereits auf mehrere Berater vorbereitet (`access_log.
  advisor_id` verweist auf `auth.users`, zusätzliche Berater sind einfach
  weitere Supabase-Auth-Nutzer).

## Setup

1. **Supabase-Projekt anlegen**
   - [supabase.com](https://supabase.com) → New Project → Region **Frankfurt**.
   - SQL-Editor öffnen, Inhalt von `supabase/schema.sql` ausführen.
   - Authentication → Providers: Email/Password aktiviert lassen (Standard).
   - Authentication → Users → einen Berater-Nutzer per Hand anlegen (E-Mail +
     Passwort) – das ist der MVP-Login.
   - Project Settings → API: `Project URL`, `anon public` Key und
     `service_role` Key notieren.

2. **Lokale Umgebung**
   ```bash
   cp .env.example .env.local
   # Werte aus Schritt 1 eintragen, plus einen beliebigen CRON_SECRET
   npm install
   npm run dev
   ```
   - Landingpage: `http://localhost:3000`
   - Selbsttest: `http://localhost:3000/test.html`
   - Login: `http://localhost:3000/login`
   - Fallliste: `http://localhost:3000/advisor`
   - Beratersicht: `http://localhost:3000/berater.html` (bzw. mit
     `?code=XXXXXXXX` für einen konkreten Fall)

3. **GitHub**
   - Dieses Verzeichnis in ein neues, leeres Repo `crossborder-nestegg` unter
     deinem Account pushen (das Repo existiert noch nicht und muss von dir
     angelegt werden – mehr dazu in der Chat-Antwort).

4. **Vercel**
   - Repo importieren, Framework „Next.js" wird automatisch erkannt.
   - Environment Variables aus `.env.local` übernehmen (alle vier), für
     Production und Preview.
   - Deploy. Der Cron-Job aus `vercel.json` wird automatisch eingerichtet,
     sobald `CRON_SECRET` gesetzt ist.

5. **Domain** (optional)
   - Unter Vercel → Settings → Domains die gewünschte Domain verbinden
     (DNS-Verfügbarkeit vorab final beim Registrar prüfen).

## Offene Punkte / bewusste Vereinfachungen

- Nur ein Berater-Account für den Start (siehe oben).
- Kein automatisiertes Rate-Limiting auf `/api/submit-case` – bei Bedarf über
  Vercel-Edge-Config oder einen Supabase-Trigger nachrüsten.
- Die jetzt im Server gespeicherten Daten sind weiterhin nur für diesen
  internen Zweck bestimmt; vor echtem Live-Betrieb: eigene
  Datenschutzerklärung final abstimmen (Text in `test.html` ist ein Entwurf),
  und die §34f/§34h-GewO-Erlaubnis-Frage klären, bevor aus dem Tool eine
  verbindliche Anlageberatung wird.
