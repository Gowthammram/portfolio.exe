-- ============================================================================
-- GOWTHAM.EXE — Table & Function Grants (Fixes "permission denied for table ...")
-- ============================================================================
-- Run this file in Supabase Dashboard -> SQL Editor if your project was
-- created without default table privileges for `anon` / `authenticated` roles.
-- Safe and idempotent; Row Level Security policies remain strictly enforced.
-- ============================================================================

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
    execute format('grant select on public.%I to anon;', tbl);
    execute format('grant select, insert, update, delete on public.%I to authenticated;', tbl);
  end loop;
end $$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.publish_draft_to_live() to authenticated;
