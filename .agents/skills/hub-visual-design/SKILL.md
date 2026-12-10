---
name: hub-visual-design
description: Visual design system for The Hub ("Aero Glass / Modern Editorial"). Use whenever designing, building, or reviewing any UI, page, or component in The Hub to preserve the Frutiger Aero x Modern Editorial aesthetic, color tokens, typography, glass surfaces, and motion restraint.
---

# The Hub — Visual Design System (Aero Glass / Modern Editorial)

## Aesthetic Direction
**Frutiger Aero × Modern Editorial**: bright, optimistic, clean, sophisticated, welcoming, and premium.
Combine the airy optimism and tactile glass depth of Frutiger Aero with the typographic discipline, generous whitespace, and structural clarity of modern editorial web design and Apple-like interfaces.

**Strictly Avoid:**
- Generic AI-generated SaaS templates, repetitive Tailwind card grids, or Bootstrap-like layouts
- Dark cyberpunk/neon developer portals or cheap Y2K clutter
- Tiny text (<14px metadata), cramped spacing, excessive icon soup, or heavy/muddy backdrop blurs
- Applying glassmorphism to every element—use glass sparingly and intentionally

## Color Tokens
- **Canvas Background**: `#EAF6FC` (with subtle sky-blue to white atmospheric gradients)
- **Primary Surface (Glass)**: `rgba(255, 255, 255, 0.78)` with `1px solid #D2E8F4` and subtle specular top highlight
- **Secondary Surface**: `rgba(255, 255, 255, 0.52)`
- **Primary Text**: `#142D40` (deep slate navy — high contrast)
- **Secondary Text**: `#607789`
- **Primary Blue**: `#248DD4`
- **Aqua Accent**: `#59C7DF`
- **Natural Green Accent**: `#71B96A` (accent only — e.g., live/verified/open-source indicators, never dominant)
- **Border**: `#D2E8F4`

## Typography
- **Display Headings**: `Satoshi` (fallback: `Plus Jakarta Sans`, `Inter`, sans-serif) — confident scale, tight tracking (`-0.025em` to `-0.03em`)
- **Interface & Body**: `Plus Jakarta Sans` (fallback: `Inter`, sans-serif)
- **Body Size**: `16px–18px` on desktop, comfortable line-height (`1.55–1.65`)
- **Metadata**: `>= 14px` wherever possible; tabular numerals (`tabular-nums`) for star counts, likes, and versions

## Glass, Depth & Motion
- **Layered Shadows**: Soft, multi-layered atmospheric shadows tinted with cool sky-slate (`rgba(20, 45, 64, 0.06)`), never harsh black drop shadows.
- **Specular Highlights**: Crisp `1px` inner top/left light edge (`rgba(255, 255, 255, 0.85)`) on elevated glass panels and primary buttons.
- **Motion (Framer Motion)**: Purposeful, calm, physical transitions (smooth page/section entrances, subtle hover lift, gallery transitions). Always respect `prefers-reduced-motion` (`useReducedMotion()` or `MotionConfig reducedMotion="user"`).
