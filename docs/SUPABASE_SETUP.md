# Supabase & OAuth Setup Guide for The Hub

This guide documents how to connect **The Hub** to a live Supabase project with PostgreSQL, Storage, Row Level Security (RLS), and Google / GitHub / Apple OAuth.

---

## 1. Create the Supabase Project
1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Copy your **Project URL** and **Publishable / Anon Key** (and optionally the **Service Role Key** for server-only admin tasks).
3. Copy `.env.example` to `.env.local` and fill in:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=
   GITHUB_TOKEN=
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

---

## 2. Run Database & Storage Migrations
Run the SQL files in `supabase/migrations/` in order using the Supabase SQL Editor or Supabase CLI (`supabase db push`):
1. `supabase/migrations/0001_initial_schema.sql` — Tables, full-text search index, and safe `handle_new_user()` auth trigger.
2. `supabase/migrations/0002_rls_policies.sql` — Row Level Security policies across all tables.
3. `supabase/migrations/0003_storage_buckets.sql` — `avatars`, `covers`, and `project-media` buckets and path-ownership policies.

---

## 3. Configure URLs in Supabase Auth
In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL (Local)**: `http://localhost:3000`
- **Site URL (Production)**: `https://your-domain.vercel.app`
- **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://your-domain.vercel.app/auth/callback`

---

## 4. Configure OAuth Providers

In each provider console, set the **Authorized Redirect / Callback URI** to your Supabase callback URL:
`https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

### A. Google OAuth
1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` to **Authorized redirect URIs**.
4. Paste Client ID and Client Secret into **Supabase → Authentication → Providers → Google**.

### B. GitHub OAuth
1. Open [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers).
2. Create a **New OAuth App** with Authorization callback URL `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
3. Paste Client ID and Client Secret into **Supabase → Authentication → Providers → GitHub**.

### C. Apple OAuth
1. In the [Apple Developer Portal](https://developer.apple.com/account/resources/identifiers/list), create a **Services ID** with **Sign in with Apple** enabled.
2. Configure the Return URL to `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
3. Generate a private key (`.p8`) for Sign in with Apple and enter the Services ID, Team ID, Key ID, and secret in **Supabase → Authentication → Providers → Apple**.
4. *Note*: Apple only sends the user's full name on the first authorization; The Hub's `handle_new_user()` trigger and `/onboarding` flow safely handle missing names on subsequent logins.
