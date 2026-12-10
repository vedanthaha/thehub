# The Hub — Architecture

## 1. Technology Stack
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4
- **UI & Motion**: Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-slot`), Lucide React, Framer Motion
- **Validation & Security**: Zod, sliding-window API rate limiting (`src/lib/rate-limit.ts`), SSRF-safe GitHub URL parser
- **Backend & Data**: Supabase (PostgreSQL, Auth, Storage, RLS) via `@supabase/ssr`
- **Session Refresh**: Next.js 16 `src/proxy.ts` (`proxy(request)`)
- **External Integration**: GitHub REST API (server-side `/api/github/import` with 300s caching)
- **Deployment Target**: Vercel (pending deployment milestone)

## 2. Folder Structure
```text
src/
  proxy.ts                        # Next.js 16 session refresh & protected route guard
  app/
    page.tsx                      # Homepage discovery experience (live Supabase + demo fallback)
    discover/                     # Software catalogue, search, facet filters, sort
    projects/[slug]/              # Project detail showcase, gallery lightbox, releases
    login/                        # Google, GitHub, Apple OAuth sign-in
    auth/callback/ & signout/     # PKCE OAuth callback & sign-out handlers
    onboarding/                   # Optional first-time creator profile setup
    settings/profile/             # Persistent creator profile settings
    u/[username]/                 # Public creator portfolio & published projects
    submit/                       # 5-step publishing flow & draft persistence
    dashboard/                    # Protected Creator Studio (projects, drafts, real analytics)
    admin/moderation/             # Admin-only moderation queue, reports & logs
    api/github/import/            # Rate-limited server-side GitHub repository importer
    api/projects/[id]/interact/   # Authenticated like, bookmark & report endpoint
    api/projects/[id]/events/     # View & download_click analytics event recorder
    api/admin/moderation/         # Admin-only approve/reject/archive endpoint
  components/                     # Shared UI, layout, projects, home, discover, auth, submit, dashboard, admin
  lib/
    supabase/                     # client.ts (browser) & server.ts (RSC/actions/routes)
    projects-service.ts           # Shared project repository (Supabase live queries + demo fallback)
    validation.ts                 # Zod schemas, MIME/extension checks, SSRF-safe GitHub parser
    rate-limit.ts                 # Sliding-window API rate limiter
  types/                          # Domain & database TypeScript interfaces
supabase/migrations/
  0001_initial_schema.sql         # Core tables, FTS index, handle_new_user() trigger
  0002_rls_policies.sql           # Row Level Security across all tables
  0003_storage_buckets.sql        # avatars, covers, project-media buckets & policies
  0004_security_hardening.sql     # search_path lock & RPC execute revocations
  0005_moderation_and_role_guard.sql # moderation_logs table & profile role escalation guard
docs/SUPABASE_SETUP.md            # Supabase project & migration setup guide
AUTH_CONFIGURATION.md             # Post-deployment OAuth provider setup guide
DEPLOYMENT_CHECKLIST.md           # Pre/post-deployment verification checklist
```
