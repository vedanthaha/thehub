-- ============================================================================
-- The Hub — 0002 Row Level Security (RLS) Policies
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_events ENABLE ROW LEVEL SECURITY;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 1. Profiles
CREATE POLICY "Public profiles are readable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2. Categories
CREATE POLICY "Categories are readable by everyone"
  ON public.categories FOR SELECT
  USING (true);

-- 3. Projects
CREATE POLICY "Published projects are public; owners and admins can view all own/all"
  ON public.projects FOR SELECT
  USING (
    status = 'published'
    OR auth.uid() = owner_id
    OR public.is_admin()
  );

CREATE POLICY "Authenticated users can create own projects"
  ON public.projects FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners and admins can update own projects"
  ON public.projects FOR UPDATE
  USING (auth.uid() = owner_id OR public.is_admin())
  WITH CHECK (auth.uid() = owner_id OR public.is_admin());

CREATE POLICY "Owners and admins can delete own projects"
  ON public.projects FOR DELETE
  USING (auth.uid() = owner_id OR public.is_admin());

-- 4. Project Tags, Releases, Links (follow parent project visibility & ownership)
CREATE POLICY "Project tags follow project visibility"
  ON public.project_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND (p.status = 'published' OR p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Owners can manage tags on own projects"
  ON public.project_tags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Project media follows project visibility"
  ON public.project_media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND (p.status = 'published' OR p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Owners can manage media on own projects"
  ON public.project_media FOR ALL
  USING (auth.uid() = owner_id OR public.is_admin())
  WITH CHECK (auth.uid() = owner_id OR public.is_admin());

CREATE POLICY "Project releases follow project visibility"
  ON public.project_releases FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND (p.status = 'published' OR p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Owners can manage releases on own projects"
  ON public.project_releases FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Project links follow project visibility"
  ON public.project_links FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND (p.status = 'published' OR p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Owners can manage links on own projects"
  ON public.project_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

-- 5. Likes & Bookmarks (unique per user/project)
CREATE POLICY "Likes are readable on published projects"
  ON public.likes FOR SELECT
  USING (
    auth.uid() = user_id OR EXISTS (
      SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.status = 'published'
    )
  );

CREATE POLICY "Authenticated users can like projects"
  ON public.likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove own likes"
  ON public.likes FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can read own bookmarks"
  ON public.bookmarks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can bookmark projects"
  ON public.bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove own bookmarks"
  ON public.bookmarks FOR DELETE
  USING (auth.uid() = user_id);

-- 6. Reports
CREATE POLICY "Authenticated users can create reports"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins and reporters can view reports"
  ON public.reports FOR SELECT
  USING (auth.uid() = reporter_id OR public.is_admin());

-- 7. Project Events (views / download clicks)
CREATE POLICY "Owners can view analytics events for own projects"
  ON public.project_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND (p.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Anyone can record an event on a published project"
  ON public.project_events FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.status = 'published'
    )
  );
