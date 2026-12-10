# The Hub — Pre-Deployment & Post-Deployment Checklist

## Pre-Deployment (Completed Locally)
- [x] Supabase project `nkvsjvsqyhqakyfqagbe` connected via `.env.local`
- [x] Migrations `0001`–`0005` applied (`profiles`, `categories`, `projects`, `project_tags`, `project_media`, `project_releases`, `project_links`, `likes`, `bookmarks`, `reports`, `project_events`, `moderation_logs`)
- [x] Row Level Security enabled on all 12 `public` tables
- [x] Profile role escalation guard (`prevent_role_escalation`) active
- [x] Storage buckets (`avatars`, `covers`, `project-media`) created with ownership RLS
- [x] TypeScript (`pnpm exec tsc --noEmit`) and production build (`pnpm run build`) passing

## Vercel Deployment (Next Milestone)
- [ ] Set environment variables in Vercel Project Settings:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `NEXT_PUBLIC_SITE_URL` (`https://<your-vercel-domain>`)
  - `GITHUB_TOKEN` (optional, recommended for higher GitHub import rate limits)
  - `SUPABASE_SERVICE_ROLE_KEY` (server-only, if admin scripts are added later)
- [ ] Deploy to Vercel and record canonical production URL

## Post-Deployment Verification
- [ ] Add production `/auth/callback` URL in Supabase Auth → URL Configuration
- [ ] Configure Google, GitHub, and Apple OAuth credentials in Supabase Dashboard
- [ ] Test end-to-end OAuth sign-in → `/onboarding` → `/submit` → `/dashboard` → `/projects/[slug]`
- [ ] Promote initial admin user via SQL (`UPDATE public.profiles SET role = 'admin' WHERE id = '...';`) and verify `/admin/moderation`
