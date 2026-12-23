-- Evergreen Supabase schema (run once in Supabase SQL Editor)
create table if not exists public.trees (
  id text primary key,
  name text not null check (char_length(name) between 1 and 50),
  theme text not null default 'classic',
  glaze text not null default 'sage',
  topper text not null default 'star',
  lights text not null default 'warm',
  ornaments text not null default 'ceramic',
  floor text not null default 'plaster',
  owner_hash text not null,
  created_at bigint not null,
  unlock_at bigint not null
);

create table if not exists public.gifts (
  id text primary key,
  tree_id text not null references public.trees(id) on delete cascade,
  sender text not null check (char_length(sender) between 1 and 50),
  message text not null check (char_length(message) between 1 and 400),
  emojis jsonb not null default '[]'::jsonb,
  photos jsonb not null default '[]'::jsonb,
  shape text not null,
  material text not null default 'glossy',
  color text not null,
  ribbon text not null,
  pattern text not null default 'solid',
  created_at bigint not null
);

create index if not exists gift_tree_created_idx on public.gifts(tree_id, created_at);

-- Lock down tables with RLS and grant server-side access to service_role only
alter table public.trees enable row level security;
alter table public.gifts enable row level security;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.trees, public.gifts to service_role;

-- Private storage bucket for gift photos (never publicly readable; served via server-signed URLs after Dec 25 UTC)
insert into storage.buckets (id, name, public)
values ('gift-photos', 'gift-photos', false)
on conflict (id) do nothing;
