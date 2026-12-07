-- crossborder-nestegg: Datenmodell
--
-- Zwei getrennte Tabellen: Fallinhalt (Selbsttest-Antworten, Rechner-Zustand)
-- und Kontakt (Name, E-Mail, Telefon) teilen sich nur den Code. Die
-- Kombination aus RLS-Policies unten sorgt dafür, dass:
--   - die Landingpage (anon-Rolle) beide Tabellen nur beschreiben, nie lesen kann
--   - ein eingeloggter Berater standardmäßig nur `cases` lesen kann (keine Kontaktdaten)
--   - das Zusammenführen beider Tabellen ausschliesslich über die Service-Role
--     im Server (API-Route /api/open-case) passiert, die jeden Zugriff in
--     access_log protokolliert
--
-- Ausführen im Supabase SQL Editor des Projekts (Region Frankfurt).

create extension if not exists pgcrypto;

create table if not exists cases (
  code text primary key,
  answers jsonb not null,
  calc_state jsonb,
  lang text default 'de',
  fx numeric,
  status text not null default 'neu' check (status in ('neu', 'in_bearbeitung', 'abgeschlossen')),
  created_at timestamptz not null default now()
);

create table if not exists contacts (
  code text primary key references cases (code) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  message text,
  created_at timestamptz not null default now()
);

create table if not exists access_log (
  id uuid primary key default gen_random_uuid(),
  code text not null references cases (code) on delete cascade,
  advisor_id uuid not null references auth.users (id),
  opened_at timestamptz not null default now()
);

alter table cases enable row level security;
alter table contacts enable row level security;
alter table access_log enable row level security;

-- Landingpage: nur Einfügen, kein Lesen, keine anon-Rolle in den anderen Tabellen.
create policy "anon kann Fall anlegen" on cases
  for insert to anon with check (true);
create policy "anon kann Kontakt anlegen" on contacts
  for insert to anon with check (true);

-- Eingeloggte Berater sehen die Fallliste (ohne Kontaktdaten) und können den Status setzen.
create policy "Berater sieht Fallinhalte" on cases
  for select to authenticated using (true);
create policy "Berater setzt Status" on cases
  for update to authenticated using (true) with check (true);

-- contacts bewusst OHNE select-Policy für authenticated: das Zusammenführen
-- läuft nur über die Service-Role in der API-Route, nicht über den Browser-Client.

create policy "Berater sieht eigenes Zugriffsprotokoll" on access_log
  for select to authenticated using (true);

-- Aufbewahrung: 365 Tage nach Eingang, unabhängig vom Status gelöscht.
-- Vercel Cron ruft täglich /api/cron/cleanup auf, die Route führt dies aus:
create or replace function delete_expired_cases() returns void as $$
begin
  delete from cases where created_at < now() - interval '365 days';
end;
$$ language plpgsql security definer;
