# The Hub — Implementation Plan

## Phase 1 & 2A: Design System, Homepage, Discover & Project Detail (Completed)
- Established `Aero Glass / Modern Editorial` design system, bundled `Satoshi` + `Inter` + `Geist Mono`, project skills, and documentation.
- Implemented `/`, `/discover` (search, category tabs, facet filters, sorting, pagination), and `/projects/[slug]` (gallery lightbox, safe Markdown, releases, technical details, creator info, related software).

## Phase 2B: Supabase, Authentication, Profiles & Publishing (Completed)
- **Milestone A**: Refined `.aero-glass` materials, added Discover mega menu in `Navbar`, and added the **Popular this week** ranked editorial list + secondary column on `/`.
- **Milestone B**: Added `supabase/migrations/` (`0001_initial_schema.sql`, `0002_rls_policies.sql`, `0003_storage_buckets.sql`), `@supabase/ssr` browser/server clients, and Next.js 16 `src/proxy.ts`.
- **Milestone C**: Implemented `/login` (Google & GitHub OAuth), `/auth/callback` (PKCE + open-redirect protection), `/auth/signout`, and `docs/SUPABASE_SETUP.md`.
- **Milestone D**: Implemented `/onboarding`, `/u/[username]`, and `/settings/profile` with avatar/cover upload validation.
- **Milestone E**: Implemented `/submit` 5-step publishing workflow with draft persistence and `/api/github/import`.
- **Milestone F**: Implemented `/dashboard` Creator Studio, `/api/projects/[id]/interact`, and updated documentation.
