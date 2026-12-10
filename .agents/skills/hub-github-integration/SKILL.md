---
name: hub-github-integration
description: GitHub REST API integration rules for The Hub. Use when implementing or reviewing repository URL parsing, server-side metadata/README/release fetching, caching, rate-limit handling, and error states.
---

# The Hub — GitHub Integration Standards

## URL Parsing & SSRF Prevention
- **Never** fetch an arbitrary user-supplied URL from the server.
- Parse and validate GitHub URLs strictly:
  - Protocol must be `https:`
  - Hostname must be exactly `github.com` (or `www.github.com`, normalized)
  - Path must match `^/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+?)(?:\.git)?/?$`
  - Extract `owner` and `repo` and construct API URLs exclusively against `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`.

## Server-Side Fetching & Endpoints
All GitHub API calls must run on the server (Route Handlers / Server Actions), never directly from client components:
- `GET /repos/{owner}/{repo}` — core metadata, stars, forks, watchers, license, homepage, default branch, repo ID
- `GET /repos/{owner}/{repo}/readme` — README content (decode base64 or request raw, then sanitize Markdown before rendering)
- `GET /repos/{owner}/{repo}/topics` — repository topics
- `GET /repos/{owner}/{repo}/releases` — latest releases and downloadable assets

## Caching, Rate Limits & Error Handling
- Use `GITHUB_TOKEN` (server env var) when available to raise rate limits; handle unauthenticated `403`/`429` (`X-RateLimit-Remaining: 0`) gracefully with `Retry-After` / reset timestamp messaging.
- Cache repository responses appropriately (e.g., Next.js `revalidate` or DB cache) — never trigger fetches on every render.
- Handle explicit error states: malformed URL, private/nonexistent repo (`404`), missing README (`404` on `/readme` should not fail the whole import), empty releases, and upstream timeout.
- Always allow creators to edit all imported fields before publishing.
