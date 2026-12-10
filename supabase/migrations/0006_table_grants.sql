-- ============================================================================
-- The Hub — 0006 Explicit Schema & Table Grants for anon and authenticated
-- ============================================================================
-- Ensures PostgREST roles (anon, authenticated) have table-level privileges,
-- while Row Level Security (0002_rls_policies.sql & 0005) enforces row access.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Publicly readable catalog & creator tables
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT INSERT, UPDATE ON public.profiles TO authenticated;

GRANT SELECT ON public.projects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.projects TO authenticated;

GRANT SELECT ON public.project_tags TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_tags TO authenticated;

GRANT SELECT ON public.project_media TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_media TO authenticated;

GRANT SELECT ON public.project_releases TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_releases TO authenticated;

GRANT SELECT ON public.project_links TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.project_links TO authenticated;

-- Community interactions
GRANT SELECT ON public.likes TO anon, authenticated;
GRANT INSERT, DELETE ON public.likes TO authenticated;

GRANT SELECT, INSERT, DELETE ON public.bookmarks TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.reports TO authenticated;

-- Analytics events & moderation logs (strictly gated by RLS)
GRANT INSERT ON public.project_events TO anon, authenticated;
GRANT SELECT ON public.project_events TO authenticated;

GRANT SELECT, INSERT ON public.moderation_logs TO authenticated;
