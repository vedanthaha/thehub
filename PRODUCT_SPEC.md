# The Hub — Product Specification

**Tagline**: *A home for things people build.*  
**Philosophy**: *"Build something. Put it out there. Let the world discover it."*

## 1. Core Purpose
The Hub is a community-powered software discovery and showcase platform where independent developers, students, designers, engineers, and makers publish software, import GitHub repositories, share media & releases, and connect with curious users.

## 2. Implemented Experiences
1. **Homepage (`/`)**: Aero Glass × Modern Editorial showcase with hero spotlight, Featured Projects, Recently Published, Popular this week, Visual Category Tiles, and Community section.
2. **Discover (`/discover`)**: Full software directory with search (name, description, creator, tags, technologies), category tabs, platform/pricing/license/type filters, sorting, and pagination.
3. **Project Detail (`/projects/[slug]`)**: Product showcase with gallery lightbox, safely rendered Markdown documentation, Releases & Downloads manifest, technical specifications, creator card, Like/Bookmark/Share/Report actions, and Related Software.
4. **Authentication & Profiles (`/login`, `/onboarding`, `/u/[username]`, `/settings/profile`)**: PKCE OAuth foundation for Google, GitHub, and Apple; optional onboarding; public creator portfolios; persistent profile & avatar/cover uploads.
5. **Publishing (`/submit`)**: 5-step wizard with server-side GitHub repository import (`/api/github/import`), media uploads, release links, live preview, draft persistence, and submission for review/publishing.
6. **Creator Studio (`/dashboard`)**: Overview of published projects, drafts, and genuine recorded views/download-link clicks; edit, resume, and delete actions.
7. **Moderation (`/admin/moderation`)**: Admin-only review queue for `pending_review` projects, open abuse reports, and `moderation_logs` audit trail.
