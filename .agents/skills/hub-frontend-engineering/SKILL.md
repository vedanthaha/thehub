---
name: hub-frontend-engineering
description: Frontend architecture, accessibility, responsiveness, and component conventions for The Hub. Use when building pages, reusable components, forms, or client interactions in Next.js App Router, React, TypeScript, and Tailwind CSS.
---

# The Hub — Frontend Engineering Standards

## Stack & Structure
- **Framework**: Next.js App Router (TypeScript, strict mode), React Server Components by default, `'use client'` only at interactive leaves.
- **Styling**: Tailwind CSS + CSS custom properties for design tokens (`src/app/globals.css`).
- **UI Primitives**: Radix UI / shadcn-style accessible primitives + `lucide-react` icons (used with restraint).
- **Animation**: Framer Motion with `MotionConfig reducedMotion="user"` at the app root.
- **Forms & Validation**: React Hook Form + Zod schemas shared between client and server.

## Component Architecture
- Never put an entire route/page into one monolithic component.
- Separate domain data/types (`src/types/`, `src/data/`), reusable UI primitives (`src/components/ui/`), layout chrome (`src/components/layout/`), and feature modules (`src/components/projects/`, `src/components/home/`).
- **Project Cards**: Support intentional visual variety (`featured`, `editorial`, `compact`) rather than a monotonous grid of identical cards. Prominent 16:10 or 16:9 media previews with clean aspect-ratio cropping.

## Responsiveness & Accessibility
- Test and design for Desktop (`>=1280px`), Tablet (`768px–1023px`), and Mobile (`375px–767px`).
- Mobile navigation must be a clean, keyboard-accessible drawer or sheet—never hidden or overflowing.
- Ensure `>= 4.5:1` contrast for normal text (`#142D40` on `#EAF6FC` / white glass passes comfortably; verify `#607789` is used on light/white surfaces for large text or >=4.5:1 where needed).
- All interactive controls (like, bookmark, search, nav links, filters) must have visible `:focus-visible` rings, semantic `<button>`/`<a>` elements, and `aria-label`s where icon-only.
- Explicit `loading`, `error`, `empty`, `success`, and `disabled` states for every async or interactive flow.
