---
name: hub-security-review
description: Security and moderation review checklist for The Hub. Use when implementing or auditing authentication, Supabase RLS, media uploads, user-generated content, download links, and admin moderation.
---

# The Hub — Security & Moderation Standards

## Core Threat Model
The Hub is a public software discovery and publishing platform. Treat all user-submitted text, Markdown, URLs, uploaded media, and release links as untrusted.

## Authentication & Authorization
- Enforce authentication on all mutating routes and server actions.
- Enforce ownership checks (`project.owner_id === user.id` or `profile.role === 'admin'`) before any update, delete, or draft access.
- Enable Supabase Row Level Security (RLS) on **every** table (`profiles`, `projects`, `project_media`, `project_releases`, `project_links`, `bookmarks`, `likes`, `reports`).
- **Never** expose `SUPABASE_SERVICE_ROLE_KEY` or secret tokens in client bundles or `NEXT_PUBLIC_*` variables.

## User-Generated Content & Links
- Render READMEs and project descriptions with sanitized Markdown (strip `<script>`, `<iframe>`, `onerror`, `javascript:` URLs; use `rehype-sanitize` or equivalent strict allowlist). Never use `dangerouslySetInnerHTML` with raw HTML.
- Validate all external URLs (website, docs, demo, community, downloads) with an explicit `https:` / `http:` protocol check.
- Video embeds must only allow an explicit provider allowlist (e.g., YouTube, Vimeo, Loom) parsed into canonical embed URLs.

## Media Uploads & Downloads
- Validate file extensions, MIME types, and magic bytes/size limits server-side before issuing signed upload URLs or storing files.
- Keep media for `draft`, `pending_review`, and `rejected` projects private (not publicly accessible via unauthenticated bucket URLs).
- Enforce upload quotas and rate limiting per user/IP.
- **Executables**: Use GitHub Releases as the initial executable hosting provider. Do not allow direct public executable hosting until malware scanning, quarantine, SHA-256 checksums, and moderation approval are in place.
- Never execute uploaded software or fetch arbitrary user-provided URLs on the server.
