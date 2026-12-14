-- ============================================================================
-- GOWTHAM.EXE — Milestone 6: Initial Relational Schema & Row Level Security
-- ============================================================================
-- Run this file in Supabase Dashboard -> SQL Editor.
-- Enforces strict separation between `'draft'` and `'published'` content,
-- plus an explicit `admin_users` allowlist checked at the database layer.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Administrator Allowlist (No public read/write policies)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Security-definer helper so RLS policies can verify admin status without
-- exposing the admin_users table directly to visitors.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Shared Timestamp Trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. Profiles (Hero & About summary)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  full_name text not null check (char_length(full_name) between 1 and 120),
  brand_name text not null check (char_length(brand_name) between 1 and 60),
  headline text not null check (char_length(headline) between 1 and 160),
  institution text not null check (char_length(institution) between 1 and 180),
  short_intro text not null,
  focus_domains jsonb not null default '[]'::jsonb,
  portrait_image_url text,
  about_blocks jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 4. Skills (Grouped & ordered)
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  category text not null check (
    category in (
      'Programming Languages',
      'AI & ML Technologies',
      'Development Tools',
      'Other Technical Skills'
    )
  ),
  summary text not null default '',
  items jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 5. Projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  name text not null check (char_length(name) between 1 and 140),
  description text not null,
  technologies jsonb not null default '[]'::jsonb,
  image_url text,
  github_url text check (github_url is null or github_url ~* '^https?://'),
  live_demo_url text check (live_demo_url is null or live_demo_url ~* '^https?://'),
  status text not null default 'Planned',
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 6. Experience
-- ----------------------------------------------------------------------------
create table if not exists public.experience (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  type text not null check (
    type in ('Internship', 'Hackathon', 'Technical Activity', 'Practical Experience')
  ),
  title text not null check (char_length(title) between 1 and 160),
  organization text not null check (char_length(organization) between 1 and 160),
  period text not null check (char_length(period) between 1 and 80),
  description text not null,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 7. Education
-- ----------------------------------------------------------------------------
create table if not exists public.education (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  degree text not null check (char_length(degree) between 1 and 180),
  institution text not null check (char_length(institution) between 1 and 200),
  period text not null check (char_length(period) between 1 and 100),
  details text not null,
  highlights jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 8. Achievements
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  category text not null check (category in ('Certificate', 'Award', 'Milestone')),
  title text not null check (char_length(title) between 1 and 180),
  issuer text not null check (char_length(issuer) between 1 and 160),
  date_label text not null check (char_length(date_label) between 1 and 60),
  description text not null,
  credential_url text check (credential_url is null or credential_url ~* '^https?://'),
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 9. Social & Contact Links
-- ----------------------------------------------------------------------------
create table if not exists public.social_links (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  platform text not null check (platform in ('Email', 'GitHub', 'LinkedIn', 'Website', 'Other')),
  label text not null check (char_length(label) between 1 and 100),
  value text not null check (char_length(value) between 1 and 200),
  href text check (href is null or href ~* '^(https?://|mailto:)'),
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 10. Website Settings & Section Order / Theme / Motion Controls (Mode A + B)
-- ----------------------------------------------------------------------------
create table if not exists public.website_settings (
  id text not null,
  stage text not null check (stage in ('draft', 'published')),
  sections jsonb not null default '[]'::jsonb,
  theme_config jsonb not null default '{}'::jsonb,
  animation_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (id, stage)
);

-- ----------------------------------------------------------------------------
-- 11. Published Content / Draft Revision Ledger
-- ----------------------------------------------------------------------------
create table if not exists public.published_content (
  stage text primary key check (stage in ('draft', 'published')),
  version integer not null default 1,
  published_at timestamptz,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 12. Triggers, Table Grants & Row Level Security Policies
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'skills',
    'projects',
    'experience',
    'education',
    'achievements',
    'social_links',
    'website_settings',
    'published_content'
  ]
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl,
      tbl
    );

    execute format('alter table public.%I enable row level security;', tbl);

    execute format('grant select on public.%I to anon;', tbl);
    execute format('grant select, insert, update, delete on public.%I to authenticated;', tbl);

    execute format('drop policy if exists "Public read published %I" on public.%I;', tbl, tbl);
    execute format(
      'create policy "Public read published %I" on public.%I for select using (stage = ''published'');',
      tbl,
      tbl
    );

    execute format('drop policy if exists "Admin full access %I" on public.%I;', tbl, tbl);
    execute format(
      'create policy "Admin full access %I" on public.%I for all using (public.is_admin()) with check (public.is_admin());',
      tbl,
      tbl
    );
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 13. Transactional Publish Helper (Admin-only)
-- ----------------------------------------------------------------------------
create or replace function public.publish_draft_to_live()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin privileges required to publish.';
  end if;

  -- Replace published rows atomically from draft rows inside each table
  delete from public.profiles where stage = 'published';
  insert into public.profiles (
    id, stage, full_name, brand_name, headline, institution, short_intro,
    focus_domains, portrait_image_url, about_blocks
  )
  select
    id, 'published', full_name, brand_name, headline, institution, short_intro,
    focus_domains, portrait_image_url, about_blocks
  from public.profiles where stage = 'draft';

  delete from public.skills where stage = 'published';
  insert into public.skills (id, stage, category, summary, items, sort_order)
  select id, 'published', category, summary, items, sort_order
  from public.skills where stage = 'draft';

  delete from public.projects where stage = 'published';
  insert into public.projects (
    id, stage, name, description, technologies, image_url, github_url,
    live_demo_url, status, is_placeholder, sort_order
  )
  select
    id, 'published', name, description, technologies, image_url, github_url,
    live_demo_url, status, is_placeholder, sort_order
  from public.projects where stage = 'draft';

  delete from public.experience where stage = 'published';
  insert into public.experience (
    id, stage, type, title, organization, period, description, is_placeholder, sort_order
  )
  select
    id, 'published', type, title, organization, period, description, is_placeholder, sort_order
  from public.experience where stage = 'draft';

  delete from public.education where stage = 'published';
  insert into public.education (
    id, stage, degree, institution, period, details, highlights, sort_order
  )
  select
    id, 'published', degree, institution, period, details, highlights, sort_order
  from public.education where stage = 'draft';

  delete from public.achievements where stage = 'published';
  insert into public.achievements (
    id, stage, category, title, issuer, date_label, description,
    credential_url, is_placeholder, sort_order
  )
  select
    id, 'published', category, title, issuer, date_label, description,
    credential_url, is_placeholder, sort_order
  from public.achievements where stage = 'draft';

  delete from public.social_links where stage = 'published';
  insert into public.social_links (
    id, stage, platform, label, value, href, is_placeholder, sort_order
  )
  select
    id, 'published', platform, label, value, href, is_placeholder, sort_order
  from public.social_links where stage = 'draft';

  delete from public.website_settings where stage = 'published';
  insert into public.website_settings (id, stage, sections, theme_config, animation_config)
  select id, 'published', sections, theme_config, animation_config
  from public.website_settings where stage = 'draft';

  insert into public.published_content (stage, version, published_at, updated_by)
  values ('published', 1, now(), auth.uid())
  on conflict (stage) do update
  set version = public.published_content.version + 1,
      published_at = now(),
      updated_by = auth.uid();
end;
$$;

revoke all on function public.publish_draft_to_live() from public;
grant execute on function public.publish_draft_to_live() to authenticated;
