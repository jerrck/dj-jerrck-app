-- DJ JERRCK Song Request App — Database Schema
-- Run this in the Supabase SQL editor for a new project.

create extension if not exists "pgcrypto";

-- ============================================================
-- DJS  (one row per DJ account; only you today, built to scale)
-- ============================================================
create table djs (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id) on delete cascade unique,
  email text unique not null,
  name text,
  business_name text default 'DJ JERRCK',
  created_at timestamptz default now()
);

-- ============================================================
-- EVENTS
-- ============================================================
create table events (
  id uuid primary key default gen_random_uuid(),
  dj_id uuid references djs(id) on delete cascade not null,
  name text not null,
  event_date date,
  slug text unique not null,
  is_active boolean default false,               -- requests open/closed
  requests_page_enabled boolean default true,
  tips_enabled boolean default true,
  min_tip_cents integer default 0,
  suggested_tips_cents integer[] default '{500,1000,2000}',
  show_requests_to_audience boolean default false,
  require_name boolean default true,
  allow_messages boolean default true,
  welcome_message text default 'Welcome! Search for a song and send your request.',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_events_dj on events(dj_id);
create index idx_events_slug on events(slug);

-- ============================================================
-- REQUESTS
-- ============================================================
create type request_status as enum ('new', 'approved', 'played', 'declined', 'archived');
create type tip_status as enum ('none', 'pending', 'paid', 'failed');

create table requests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade not null,
  song_title text not null,
  artist text not null,
  album_art_url text,
  external_track_id text,                          -- Spotify track ID
  requester_name text,
  message text,
  tip_amount_cents integer default 0,
  tip_status tip_status default 'none',
  stripe_payment_intent_id text,
  stripe_checkout_session_id text,
  status request_status default 'new',
  client_fingerprint text,                          -- browser-generated id, for dedupe
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_requests_event on requests(event_id);
create index idx_requests_event_status on requests(event_id, status);
create index idx_requests_event_created on requests(event_id, created_at desc);
create index idx_requests_event_tip on requests(event_id, tip_amount_cents desc);

-- Prevent the exact same person from spamming the exact same song
-- within a short window (also enforced in the API layer with a
-- softer, friendlier message).
create unique index idx_requests_dedupe
  on requests (event_id, client_fingerprint, external_track_id)
  where status = 'new';

-- ============================================================
-- updated_at triggers
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_events_updated_at
  before update on events
  for each row execute procedure set_updated_at();

create trigger trg_requests_updated_at
  before update on requests
  for each row execute procedure set_updated_at();

-- ============================================================
-- Auto-create a djs row whenever a new Supabase Auth user signs up
-- (so you don't have to manually insert one after creating your login)
-- ============================================================
create or replace function public.handle_new_dj_user()
returns trigger as $$
begin
  insert into public.djs (auth_user_id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_dj_user();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table djs enable row level security;
alter table events enable row level security;
alter table requests enable row level security;

-- DJs can only see/edit their own dj row
create policy "dj_select_own" on djs for select
  using (auth_user_id = auth.uid());
create policy "dj_update_own" on djs for update
  using (auth_user_id = auth.uid());

-- DJs can manage only their own events
create policy "events_select_own" on events for select
  using (dj_id in (select id from djs where auth_user_id = auth.uid()));
create policy "events_insert_own" on events for insert
  with check (dj_id in (select id from djs where auth_user_id = auth.uid()));
create policy "events_update_own" on events for update
  using (dj_id in (select id from djs where auth_user_id = auth.uid()));
create policy "events_delete_own" on events for delete
  using (dj_id in (select id from djs where auth_user_id = auth.uid()));

-- Public (anon) can read only minimal event info needed to render
-- the request page, and only if the event exists — enforced by
-- selecting specific columns in application code. For simplicity
-- and safety we allow full-row select on events to anon, since
-- events contain no sensitive data (no auth tokens, etc).
create policy "events_public_read" on events for select
  using (true);

-- DJs manage requests for their own events
create policy "requests_select_own" on requests for select
  using (event_id in (select id from events where dj_id in (select id from djs where auth_user_id = auth.uid())));
create policy "requests_update_own" on requests for update
  using (event_id in (select id from events where dj_id in (select id from djs where auth_user_id = auth.uid())));
create policy "requests_delete_own" on requests for delete
  using (event_id in (select id from events where dj_id in (select id from djs where auth_user_id = auth.uid())));

-- Public (anon) can INSERT requests (submit a request) and can SELECT
-- requests only for events that have show_requests_to_audience = true.
create policy "requests_public_insert" on requests for insert
  with check (
    event_id in (
      select id from events
      where is_active = true and requests_page_enabled = true
    )
  );

create policy "requests_public_select_if_shown" on requests for select
  using (
    event_id in (
      select id from events where show_requests_to_audience = true
    )
  );

-- ============================================================
-- Realtime
-- ============================================================
alter publication supabase_realtime add table requests;
