# The Hub — Design System (`Aero Glass / Modern Editorial`)

## 1. Visual Philosophy
**Aero Glass / Modern Editorial** blends the optimistic clarity and tactile translucency of Frutiger Aero with the restraint, typographic hierarchy, and generous negative space of modern editorial design and Apple-like software marketplaces.

- **Bright & Optimistic**: Airy sky-tinted canvas (`#EAF6FC`) with soft atmospheric light, never dark cyberpunk or generic SaaS grey.
- **Editorial Discipline**: Confident display headings, 16–18px body copy, >=14px metadata, generous section rhythm, and clear visual hierarchy.
- **Intentional Glass**: Translucent white surfaces (`rgba(255, 255, 255, 0.78)`) with crisp `1px` sky-tinted borders (`#D2E8F4`), subtle specular top highlights, and mild backdrop blur—applied only to elevated navigation, hero panels, and key interactive surfaces.

## 2. Color Palette

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--hub-bg` | `#EAF6FC` | Primary page canvas |
| `--hub-surface-primary` | `rgba(255, 255, 255, 0.78)` | Elevated glass cards, floating nav, modals |
| `--hub-surface-secondary` | `rgba(255, 255, 255, 0.52)` | Subtle containers, category tiles, secondary pills |
| `--hub-text-primary` | `#142D40` | Headings, body copy, primary labels |
| `--hub-text-secondary` | `#607789` | Subtitles, metadata, captions |
| `--hub-blue` | `#248DD4` | Primary actions, active links, focus rings |
| `--hub-aqua` | `#59C7DF` | Atmospheric accents, subtle highlights, badges |
| `--hub-green` | `#71B96A` | Accent only (open-source, verified, live status) |
| `--hub-border` | `#D2E8F4` | Hairline borders and glass edges |

## 3. Typography
- **Display**: `Satoshi` (loaded via Fontshare/local, fallback `Plus Jakarta Sans`, `Inter`, sans-serif)
- **Body / UI**: `Plus Jakarta Sans` (fallback `Inter`, sans-serif)
- **Scale**:
  - Hero Display: `clamp(2.5rem, 5vw, 4.25rem)`, line-height `1.06`, tracking `-0.03em`
  - Section Heading: `clamp(1.75rem, 3vw, 2.5rem)`, line-height `1.15`, tracking `-0.025em`
  - Card Title: `1.125rem–1.375rem`, weight `600–700`
  - Body: `1rem–1.125rem` (`16px–18px`), line-height `1.6`
  - Metadata / Badges: `0.875rem` (`14px`) minimum for primary metadata

## 4. Surfaces, Shadows & Specular Highlights
- **Glass Panel**: `background: rgba(255, 255, 255, 0.78); backdrop-filter: blur(16px); border: 1px solid #D2E8F4; box-shadow: 0 12px 36px -12px rgba(20, 45, 64, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9);`
- **Soft Card**: Solid/near-solid crisp white (`rgba(255, 255, 255, 0.92)`) for high-readability project cards with `1px solid #D2E8F4` and subtle hover lift (`translateY(-2px)`).
- **Aero Pill Button**: Subtle vertical sky-blue sheen (`linear-gradient(180deg, #349CE2 0%, #248DD4 100%)`) with `inset 0 1px 0 rgba(255, 255, 255, 0.35)` and soft blue shadow.

## 5. Motion Principles
- Powered by **Framer Motion** wrapped in `<MotionConfig reducedMotion="user">`.
- Entrance animations: subtle `y: 12 -> 0`, `opacity: 0 -> 1` with smooth cubic-bezier `[0.22, 1, 0.36, 1]`.
- Hover elevation: gentle 150–200ms transitions without jarring bounces.
