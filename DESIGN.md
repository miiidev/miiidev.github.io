---
name: miiidev
description: Ahmad Syahmi's portfolio. Modern flat UI, light and dark, with scroll motion from ScrollCraft.
colors:
  light:
    bg: "#f6f6f3"
    surface: "#ffffff"
    surface-2: "#ecece7"
    ink: "#111114"
    ink-2: "#53545b"
    line: "#e2e2dc"
    accent: "#2f5bff"
    accent-soft: "#e3e9ff"
    amber: "#ffb224"
    green: "#1fb36b"
  dark:
    bg: "#0d0d10"
    surface: "#16161a"
    surface-2: "#1e1e23"
    ink: "#f3f3f0"
    ink-2: "#a4a5ad"
    line: "#2a2a30"
    accent: "#7891ff"
    accent-soft: "#1d2340"
typography:
  family: "Geist Variable, ui-sans-serif, system-ui, sans-serif"
  display: { fontSize: "clamp(3.25rem, 10vw, 7.5rem)", fontWeight: 650, lineHeight: 0.92, letterSpacing: "-0.055em" }
  section: { fontSize: "clamp(2.25rem, 5.5vw, 4rem)", fontWeight: 600, lineHeight: 1.02, letterSpacing: "-0.04em" }
  statement: { fontSize: "clamp(1.75rem, 4.2vw, 3.25rem)", fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.035em" }
  body: { fontSize: "1.0625rem", fontWeight: 400, lineHeight: 1.6 }
rounded:
  small: "10px"
  card: "18px"
  large: "28px"
  pill: "999px"
---

# miiidev: flat

## Principles

- **Flat.** Solid fills only: no shadows, no gradients, no glass. Things separate by tone (bg → surface → surface-2) and a 1px line.
- **One accent.** Electric blue carries every primary action and the contact block. Amber and green appear only as hero shapes, project tints and marquee marks.
- **Big, tight type.** One family (Geist). Headlines are heavy and tightly tracked; body stays calm and muted.
- **Motion is smooth, never in the way.** Everything is readable with no script, no waiting and no interaction.

## Layout

Sticky solid header (handle, nav, Résumé pill, 2px reading-progress bar) → hero (status pill, name, role, one-line pitch, two buttons, featured-project card; flat portrait composition on the right, below on phones) → skills band (dark, drifting) → About (word-by-word statement, then a Milestones timeline: oldest first by start date (an undated "Now" entry follows the previous entry of its kind), cards alternating either side of a centre line on desktop, one column right of a left-hand line on phones; colour by kind: experience blue, education green, achievement amber) → Work (one wide card per project, image side alternating) → Toolkit (three group cards with colour-dot chips) → Contact (solid accent block with the form on a white card) → footer.

## Motion (ScrollCraft, `src/motion/`)

`@scrollcraft/core` is used directly; `@scrollcraft/react` 0.1.1 cannot be installed (its published manifest depends on `workspace:*`), so `src/motion/` is a thin React layer over the core solvers, run on ScrollCraft's shared ticker with viewport culling.

| Effect | Solver | Where |
| --- | --- | --- |
| Inertial scroll, anchor glide | `InertiaEngine` (Lenis) | page; mouse/trackpad only |
| Fade-and-lift on first view | `revealObserver` | section heads, project cards, milestone cards (from their side), toolkit cards, contact |
| Self-drawing milestone line | ScrollCraft ticker + `src/motion/timeline.ts` (`--fill`, `[data-reached]`) | About timeline: the line draws to a pen line at 60% of the viewport, each node lights as the line reaches it, the ongoing one pings |
| Parallax drift | `ParallaxSolver` (JS driver, follows the smoothed scroll) | hero shapes and portrait, project screenshots |
| Velocity marquee (moves only while scrolling) | `VelocityMarqueeSolver` | skills band |
| Word-by-word light-up | `TextRevealSolver` | About statement |
| Magnetic pull | `MagneticSolver` | hero buttons, contact email; mouse only, set up when idle |
| Reading progress | engine metrics → `scaleX` | header bar |

The hero entrance is plain CSS (`translate`/`scale` keyframes, which compose with the parallax transform), so the first screen never waits on a script.

## Reduced motion and touch

- `prefers-reduced-motion`: no inertia, no parallax, no magnetic pull, no hero entrance; reveals show at once; words are fully lit; the timeline is drawn in full; the skills band stops and wraps.
- Touch: native scrolling (no inertia, no magnetic); parallax, reveals and the marquee still run.

## Accessibility

- Contrast (WCAG AA, checked): ink-2 on bg 7.0:1 light and 7.9:1 dark; text on the accent 5.2:1 light and 6.8:1 dark; small accent labels use `--accent-text` (5.6:1 on accent-soft); state badges 5.3:1 or better.
- Repeated marquee copies and the per-word spans are `aria-hidden`; the bio is read once as plain text.
- Every section is labelled by its heading; the whole project card is one button with the project's name; 44px minimum targets; visible focus rings.
