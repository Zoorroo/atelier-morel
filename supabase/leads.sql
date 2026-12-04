-- Optional. Run in the Supabase SQL editor, then set SUPABASE_URL,
-- SUPABASE_SERVICE_ROLE_KEY and LEADS_STORE=supabase.
-- The service role key stays on the server. Do not enable anonymous inserts.

create table if not exists public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null default '',
  project_type text not null,
  budget text not null,
  timeline text not null,
  location text not null,
  plot_status text not null,
  score integer not null,
  qualified boolean not null,
  region text not null,
  reasons jsonb not null default '[]'::jsonb
);

alter table public.leads enable row level security;

-- No policies: the anon key cannot read or write.
-- The Next.js server uses the service role key, which bypasses RLS.
