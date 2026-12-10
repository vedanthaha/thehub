# The Hub — OAuth & Authentication Configuration

OAuth providers are intentionally **not** configured with production URLs until after the Vercel deployment URL is available. Once deployed, complete the steps below.

## 1. Supabase Auth URL Configuration
In **Supabase Dashboard → Authentication → URL Configuration** (Project `nkvsjvsqyhqakyfqagbe`):
- **Site URL**: `https://<your-vercel-domain>`
- **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://<your-vercel-domain>/auth/callback`

## 2. Supabase Callback URL (Used in Provider Consoles)
`https://nkvsjvsqyhqakyfqagbe.supabase.co/auth/v1/callback`

## 3. Provider Setup

### Google OAuth
1. In **Google Cloud Console → APIs & Services → Credentials**, create an OAuth 2.0 Web Application Client.
2. Add `https://nkvsjvsqyhqakyfqagbe.supabase.co/auth/v1/callback` as an **Authorized redirect URI**.
3. Copy Client ID and Client Secret into **Supabase → Authentication → Providers → Google**.

### GitHub OAuth
1. In **GitHub → Settings → Developer settings → OAuth Apps**, create a New OAuth App.
2. Set **Homepage URL** to `https://<your-vercel-domain>` and **Authorization callback URL** to `https://nkvsjvsqyhqakyfqagbe.supabase.co/auth/v1/callback`.
3. Copy Client ID and Client Secret into **Supabase → Authentication → Providers → GitHub**.

### Apple OAuth
1. In **Apple Developer Portal → Identifiers**, configure a Services ID with **Sign in with Apple**.
2. Set Return URL to `https://nkvsjvsqyhqakyfqagbe.supabase.co/auth/v1/callback`.
3. Generate a `.p8` key and configure Services ID, Team ID, Key ID, and secret in **Supabase → Authentication → Providers → Apple**.
4. Note: `handle_new_user()` and `/onboarding` handle subsequent Apple logins where `full_name` is omitted.
