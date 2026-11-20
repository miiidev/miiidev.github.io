---
name: miiidev
description: Ahmad Syahmi's portfolio. Modern flat UI, light and dark, with scroll motion from ScrollCraft.
colors:
  light: { bg: "#f6f6f3", surface: "#ffffff", surface-2: "#ecece7", ink: "#111114", ink-2: "#53545b", ink-3: "#6b6c72", line: "#e2e2dc", accent: "#2f5bff", accent-text: "#2448e0", live: "#16a34a" }
  dark: { bg: "#0d0d10", surface: "#16161a", surface-2: "#1e1e23", ink: "#f3f3f0", ink-2: "#a4a5ad", ink-3: "#8a8b93", line: "#2a2a30", accent: "#7891ff", accent-text: "#8ea2ff", live: "#4cc38a" }
typography:
  family: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
  mono: "Geist Mono Variable: status line, dates, counts, project meta, key-fact readouts, section labels"
  display: { fontSize: "clamp(3rem, 8vw, 6rem)", fontWeight: 500, lineHeight: 0.98, letterSpacing: "-0.035em" }
  section: { fontSize: "clamp(2.25rem, 5vw, 3.5rem)", fontWeight: 500, lineHeight: 1.05, letterSpacing: "-0.03em" }
  statement: { fontSize: "clamp(1.625rem, 3.6vw, 2.75rem)", fontWeight: 400, lineHeight: 1.2, letterSpacing: "-0.02em" }
  body: { fontSize: "1.0625rem", fontWeight: 400, lineHeight: 1.6 }
rounded:
  xs: "6px (tags)"
  small: "10px (buttons, inputs, chips, readouts)"
  card: "16px"
  large: "20px (project cards, panels, portrait)"
motion:
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  durations: "160ms feedback, 320ms node/line state, 480-500ms entrances; rise 8-12px"
---

# miiidev: flat

## Principles

- **Flat.** Solid fills only: no shadows, no gradients, no glass. Things separate by tone (bg → surface → surface-2) and a 1px line.
- **One accent.** Electric blue marks the primary button, the drawn milestone line, links to case studies and focus. Nothing else is coloured except the green "live" dots; the project screenshots carry the colour.
- **Calm type.** Geist at 400/500, sentence case, no heavy headings. Geist Mono for figures and meta.
- **Signature.** Each project's key fact is set as a mono readout (hairline box), on its card and on the hero's featured card.
- **Unslopped (2026-11-20)** with heydamir/unslop (CC BY 4.0): no pulsing dots, no decorative shapes, no full-pill radii, no headline periods.
- **Motion is smooth, never in the way.** Everything is readable with no script, no waiting and no interaction.

## Layout

Sticky solid header (handle, nav, Résumé pill, 2px reading-progress bar) → hero (mono status line, name, role, one-line pitch, two buttons, featured-project card with key-fact readout; portrait on the right, below on phones) → skills band (dark, drifting) → About (word-by-word statement, then a Milestones timeline: oldest first by start date (an undated "Now" entry follows the previous entry of its kind), cards alternating either side of a centre line on desktop, one column right of a left-hand line on phones; kind named in mono text, not colour) → Work (one wide card per project, image side alternating) → Toolkit (three group cards with plain chips) → Contact (raised panel, mono email link, accent only on Send) → footer.

## Motion (ScrollCraft, `src/motion/`)

`@scrollcraft/core` is used directly; `@scrollcraft/react` 0.1.1 cannot be installed (its published manifest depends on `workspace:*`), so `src/motion/` is a thin React layer over the core solvers, run on ScrollCraft's shared ticker with viewport culling.

| Effect | Solver | Where |
| --- | --- | --- |
| Inertial scroll, anchor glide | `InertiaEngine` (Lenis) | page; mouse/trackpad only |
| Fade-and-lift on first view | `revealObserver` | section heads, project cards, milestone cards (from their side), toolkit cards, contact |
| Self-drawing milestone line | ScrollCraft ticker + `src/motion/timeline.ts` (`--fill`, `[data-reached]`) | About timeline: the line draws to a pen line at 60% of the viewport, each node lights as the line reaches it, the ongoing one stays hollow |
| Parallax drift | `ParallaxSolver` (JS driver, follows the smoothed scroll) | project screenshots only (small) |
| Velocity marquee (moves only while scrolling) | `VelocityMarqueeSolver` | skills band |
| Word-by-word light-up | `TextRevealSolver` | About statement |
| Reading progress | engine metrics → `scaleX` | header bar |

The hero entrance is plain CSS (`translate`/`scale` keyframes, which compose with the parallax transform), so the first screen never waits on a script.

## Reduced motion and touch

- `prefers-reduced-motion`: no inertia, no parallax, no hero entrance; reveals show at once; words are fully lit; the timeline is drawn in full; the skills band stops and wraps.
- Touch: native scrolling (no inertia); parallax, reveals and the marquee still run.

## Accessibility

- Contrast (WCAG AA, checked): ink-2 on bg 7.0:1 light and 7.9:1 dark; text on the accent 5.2:1 light and 6.8:1 dark; small accent labels use `--accent-text` (5.6:1 on accent-soft); state badges 5.3:1 or better.
- Repeated marquee copies and the per-word spans are `aria-hidden`; the bio is read once as plain text.
- Every section is labelled by its heading; the whole project card is one button with the project's name; 44px minimum targets; visible focus rings.
