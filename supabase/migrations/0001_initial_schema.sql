-- ============================================================================
-- The Hub — 0001 Initial Relational Schema
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
DO $$ BEGIN
  CREATE TYPE public.project_status AS ENUM (
    'draft',
    'pending_review',
    'published',
    'rejected',
    'archived'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.pricing_model AS ENUM (
    'Free',
    'Open Source',
    'Freemium',
    'Paid',
    'Experimental'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- 1. Profiles (linked 1:1 to auth.users, never exposing auth.users directly)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL
    CONSTRAINT username_format CHECK (username ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  display_name TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '' CONSTRAINT bio_length CHECK (char_length(bio) <= 500),
  avatar_url TEXT,
  cover_image_url TEXT,
  website_url TEXT,
  github_url TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  onboarding_completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles (username);

-- ============================================================================
-- 2. Categories
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.categories (slug, name, description, sort_order) VALUES
  ('developer-tools', 'Developer Tools', 'Profilers, local runners, API sandboxes, and editor companions.', 1),
  ('ai-ml', 'AI & Machine Learning', 'Local inference, agent inspectors, and multimodal workflows.', 2),
  ('productivity', 'Productivity', 'Calm note-taking, window managers, and distraction-free focus tools.', 3),
  ('desktop-apps', 'Desktop Applications', 'Native macOS, Windows, and Linux software crafted with care.', 4),
  ('web-apps', 'Web Applications', 'Browser-native studios, calculators, and collaborative canvases.', 5),
  ('design-creative', 'Design & Creative', 'Type specimens, shader labs, audio synths, and vector tools.', 6),
  ('automation', 'Automation', 'File pipelines, webhooks, and scheduled background helpers.', 7),
  ('utilities', 'Utilities', 'Small, sharp single-purpose tools that solve one annoyance well.', 8),
  ('games', 'Games', 'Indie experiments, puzzle engines, and cozy simulation worlds.', 9),
  ('open-source', 'Open Source', 'MIT, Apache, and GPL projects welcoming contributors.', 10)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 3. Projects
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL
    CONSTRAINT project_slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,79}$'),
  name TEXT NOT NULL CONSTRAINT project_name_len CHECK (char_length(name) BETWEEN 2 AND 100),
  tagline TEXT NOT NULL DEFAULT '' CONSTRAINT project_tagline_len CHECK (char_length(tagline) <= 180),
  description TEXT NOT NULL DEFAULT '',
  long_description TEXT NOT NULL DEFAULT '',
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  project_type TEXT NOT NULL DEFAULT 'Developer Tool',
  platforms TEXT[] NOT NULL DEFAULT '{}'::text[],
  technologies TEXT[] NOT NULL DEFAULT '{}'::text[],
  pricing public.pricing_model NOT NULL DEFAULT 'Open Source',
  license TEXT,
  language TEXT,
  framework TEXT,
  version TEXT NOT NULL DEFAULT 'v0.1.0',
  github_url TEXT,
  github_repo_id BIGINT,
  github_stars INTEGER,
  forks INTEGER,
  website_url TEXT,
  docs_url TEXT,
  demo_url TEXT,
  icon_url TEXT,
  cover_image_url TEXT,
  status public.project_status NOT NULL DEFAULT 'draft',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  likes_count INTEGER NOT NULL DEFAULT 0,
  bookmarks_count INTEGER NOT NULL DEFAULT 0,
  views_count INTEGER NOT NULL DEFAULT 0,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(tagline, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C')
  ) STORED,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_owner ON public.projects (owner_id);
CREATE INDEX IF NOT EXISTS idx_projects_status_published ON public.projects (status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects (category_id);
CREATE INDEX IF NOT EXISTS idx_projects_search ON public.projects USING GIN (search_vector);

-- ============================================================================
-- 4. Project Tags, Media, Releases, Links
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.project_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  UNIQUE (project_id, tag)
);

CREATE INDEX IF NOT EXISTS idx_project_tags_tag ON public.project_tags (tag);

CREATE TABLE IF NOT EXISTS public.project_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  storage_path TEXT,
  external_url TEXT,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_media_project ON public.project_media (project_id, sort_order);

CREATE TABLE IF NOT EXISTS public.project_releases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  release_date DATE,
  release_notes TEXT NOT NULL DEFAULT '',
  assets JSONB NOT NULL DEFAULT '[]'::jsonb,
  external_release_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_releases_project ON public.project_releases (project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.project_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'website' CHECK (kind IN ('github', 'website', 'docs', 'demo', 'community', 'download')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_links_project ON public.project_links (project_id);

-- ============================================================================
-- 5. Community Interactions: Likes, Bookmarks, Reports, Analytics Events
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, project_id)
);

CREATE INDEX IF NOT EXISTS idx_likes_project ON public.likes (project_id);

CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, project_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON public.bookmarks (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'dismissed', 'actioned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.project_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'download_click')),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_events_project ON public.project_events (project_id, event_type, created_at DESC);

-- ============================================================================
-- 6. Updated-at Trigger & Safe Auth Profile Trigger
-- ============================================================================
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Safe auth.users -> public.profiles trigger (schema-qualified, safe search_path, Apple-safe)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  raw_name TEXT;
  base_username TEXT;
  candidate_username TEXT;
  avatar TEXT;
BEGIN
  raw_name := COALESCE(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    NEW.raw_user_meta_data ->> 'user_name',
    split_part(COALESCE(NEW.email, 'maker'), '@', 1),
    'maker'
  );

  base_username := lower(regexp_replace(raw_name, '[^a-zA-Z0-9_-]+', '', 'g'));
  IF char_length(base_username) < 3 THEN
    base_username := 'maker';
  END IF;
  base_username := left(base_username, 20);
  candidate_username := base_username || '-' || substr(replace(NEW.id::text, '-', ''), 1, 6);

  avatar := COALESCE(
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'picture'
  );

  INSERT INTO public.profiles (id, username, display_name, avatar_url)
  VALUES (NEW.id, candidate_username, left(raw_name, 80), avatar)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
