# Portfolio Revamp — miiidev.github.io

Date: 2026-11-18
Status: **Superseded** by `2026-11-18-portfolio-rebuild-assembly-design.md` (user chose to start from scratch with a full-motion "Assembly" direction).

## Revision History

- Rev 1 (2026-11-18): initial plan with "Detection" concept.
- Rev 2 (2026-11-18): concept switched to **"Inference"**; dark by default; toolkit filter link chosen; theme toggle deferred.

## Goal

Rebuild the portfolio around **one concept with motion that serves it**. Target the motion *amount* of yusufyunus.com (a story told in a few scroll moments, plus playful interactions the visitor triggers) while staying lighter: one concept, two signature interactions, nothing that blocks the content.

This is a rebuild, not a restyle. Stack stays: React 19 + Vite + Tailwind 4 + Framer Motion, deployed to GitHub Pages at `https://miiidev.github.io`.

## References

| Reference | What we take | What we leave |
|---|---|---|
| [yusufyunus.com](https://yusufyunus.com) | Concept-driven narrative, numbered chapters, scroll as storytelling, recruiter fallback page | Entry gate screen, toy count, density, its "signal from noise" metaphor |
| [emilkowal.ski](https://emilkowal.ski) | Interaction polish: springs, fast hovers, motion you feel more than see | — |
| [leerob.com](https://leerob.com), [paco.me](https://paco.me) | Calm single-column layout, typography doing the heavy lifting | Near-zero motion |
| [linear.app](https://linear.app) | Fade-and-rise scroll reveals, subtle glow | SaaS landing structure |
| [brittanychiang.com](https://brittanychiang.com) | Numbered sections, restrained dark palette | Sidebar layout |

## Concept: "Inference"

The page reads like **one forward pass through a model**: the visitor is the data, scrolling moves it through the layers, and the contact section is the output.

```
  ●  input       Ahmad Syahmi, Software & AI Developer
  │
  ●  layer.1     Work
  │
  ●  layer.2     Story
  │
  ●  layer.3     Toolkit
  │
  ◉  output      Contact   ✓ inference complete · 14.2s
```

- **The rail:** a thin vertical line runs down the left side of the content. It fills with the accent colour as you scroll, like data flowing through the network.
- **Nodes:** each chapter has a node on the rail with a mono stage label (`input`, `layer.1`, …, `output`). A node activates (outline → filled, small glow) when the fill reaches it.
- **Output:** the contact chapter shows `✓ inference complete · {t}s`, where `{t}` is the **real** time since the page loaded. A small honest detail that rewards people who scroll to the end.

Why this concept: it comes from your ML work, it gives the page a clear beginning, middle and end, and it is clearly different from Yusuf's noise/signal theme. It follows PRODUCT.md: machine texture **as accents, never as structural chrome**. The rail is one 1px line plus labels, not an editor window or terminal frame.

Rules for the motif:
- Exactly one rail. No other decorative lines compete with it (the old Story timeline line is merged into the rail, see below).
- Stage labels use Geist Mono at small size, `aria-hidden`; real headings carry the meaning for screen readers.
- No fake loading, no progress bars that block content, no "typing" effects that delay text.

## Information Architecture

Five chapters on a single page, plus one extra page.

| Stage | Chapter | Content | Replaces |
|---|---|---|---|
| `input` | Hero | Name, role, one-line bio, two buttons (View work, Talk), status line | HeroSection |
| `layer.1` | Work | 3 featured projects as cards; each expands into a case study | ProjectsSection, ProjectCard, MobileCardStack |
| `layer.2` | Story | One merged timeline: education, experience, achievements | AboutSection, ExperienceSection, AchievementsSection |
| `layer.3` | Toolkit | Skills grouped by domain, as "features" that filter Work | SkillsSection |
| `output` | Contact | Form (Formspree), email, GitHub, WhatsApp, inference-complete line | ContactFooter, ContactForm |
| — | `/resume/` | Plain, printable one-page résumé, no animation | new |

Work comes first after the hero because recruiters skim.

`/resume/` is a second Vite entry point (`resume/index.html`), so GitHub Pages serves it as a real page with no SPA 404 workaround. It is linked from the nav and the hero.

## The Rail

### Desktop (`lg`, ≥1024px)

- Positioned in the left margin of the content column, `position: sticky`-free: it is a real element spanning the main content's height.
- Fill is a second line on top, driven by `useScroll({ target: main })` → `scaleY` with `transform-origin: top`. Transform only, so it stays smooth on low-end devices.
- Nodes sit at each chapter heading. Activation uses `useMotionValueEvent` on the scroll progress, not a separate observer per node.
- Story timeline entries become **small sub-nodes** on the same rail, between `layer.2` and `layer.3`. This replaces `sticky-timeline.tsx`.

### Tablet (`md`, 768–1023px)

Same rail, with labels shortened to `l.1`, `l.2`, `l.3` if space is tight.

### Mobile (<768px)

No side rail (it would eat the 16px gutter). Instead:
- A 2px fill bar along the top edge of the bottom pill nav shows progress.
- The pill nav shows the current stage label next to the section name: `layer.2 · story`.
- Chapter headings show their stage label above the title.

## Signature Interactions (max two)

### 1. Project card → case study (main signature)

- Desktop hover: the card's connector to the rail lights up and the card lifts slightly (`spring.snappy`). A mono label appears in the corner: `activation 0.9x`.
- Clicking or tapping expands the card into a full case study using a Framer Motion shared `layoutId`: image, title and tags move into place instead of a cut to a new view.
- Case study sections: Problem, Approach, Result, Stack, plus repo and demo links.
- Close with Esc, the close button, or the browser back button (sync with `history.pushState` and `#work/<slug>`, so links can be shared and back works).
- Mobile: a full-screen sheet that slides up from the card, swipe down to close.
- Focus is trapped while open and returns to the card when closed.

### 2. Toolkit → Work filter link ("features activate projects")

Tapping a skill chip activates the projects that use it (matched against `Project.tags`). Matching cards stay at full opacity with their rail connector lit; the others dim to ~40%. The page scrolls to Work if it is out of view. Tapping the chip again, or pressing Esc, clears the filter. Chips are buttons with `aria-pressed`, and a polite live region announces "2 projects use PyTorch".

## Scroll Moments (max three)

1. **Hero load (`input`):** name and role rise in (staggered, ~400ms total), then the `input` node activates. Plays once, with no gate screen.
2. **The rail fill:** continuous and scroll-linked, with nodes activating as they are reached. This is the main motion of the site.
3. **Output:** when Contact enters view, the `output` node pulses once and the `✓ inference complete · {t}s` line fades in.

Everything else: quiet 12px fade-and-rise reveals, at most one per block (not one per element).

## Motion System

Defined once in `src/utils/animations.ts`; components import these and never hard-code durations.

| Token | Value | Use |
|---|---|---|
| `duration.fast` | 150ms | hover, press, colour changes |
| `duration.base` | 250ms | small UI changes, node activation |
| `duration.enter` | 400ms | reveals, hero entrance |
| `ease.out` | `[0.22, 1, 0.36, 1]` | entrances |
| `spring.snappy` | `{ stiffness: 500, damping: 35 }` | card hover lift, chip press |
| `spring.soft` | `{ stiffness: 260, damping: 30 }` | case-study expand, mobile sheet |
| `spring.rail` | `{ stiffness: 120, damping: 30, restDelta: 0.001 }` | smoothing the rail fill (`useSpring` on scroll progress) |
| `reveal.distance` | 12px | fade-and-rise |
| `stagger` | 60ms | hero lines, list items |

Rules:
1. Animate only `transform` and `opacity`. Use `layout` animations for size and position changes.
2. Nothing over 500ms except the hero entrance sequence.
3. No ambient loops (nothing moves on its own after load), except the blinking cursor in the status line.
4. Keep `MotionConfig reducedMotion="user"`. With reduced motion: the rail fill tracks scroll without spring smoothing, nodes switch state instantly, reveals become opacity-only, and case studies open with a fade.
5. Use `LazyMotion` + `domAnimation` to cut Framer Motion's bundle cost.

## Visual System

Keep the existing tokens in `src/index.css` (cool slate + cyan, Geist + Geist Mono) as the starting point. Dark is the default and the only theme at launch; `ThemeToggle` is removed from the UI for now (see Decisions). Changes:
- Drop the page-background glow blobs and grid. The rail replaces them as the techy accent.
- Use fewer card containers: Story and Toolkit become cardless lists. Only project cards stay as cards.
- Content column: `max-w-[720px]` for text, `max-w-[1120px]` for the Work grid. On `lg+`, reserve ~56px of left margin for the rail and labels.
- Hero name: `clamp(2.5rem, 7vw, 5rem)`, extrabold, tight tracking.
- Rail: `--color-edge` for the track, `--color-accent` for the fill and active nodes, `--color-glow-soft` for the active-node glow.

## Responsiveness

- Mobile first. Breakpoints: base (phones), `md` 768px, `lg` 1024px.
- Work: one column on mobile, two on `md+`, with the first project spanning full width on `lg`.
- Hover effects only under `(hover: hover)`; touch devices get the lift on press instead.
- Keep: 44px touch targets, mobile bottom pill nav, skip link, `aria-current` nav.
- Test at 360px, 390px, 768px, 1024px, 1440px.

## Performance Budget

| Metric | Target |
|---|---|
| JS (gzip) | ≤ 130 kB (currently 125 kB) |
| LCP (mobile, 4G) | < 2.0s |
| CLS | < 0.05 |
| INP | < 200ms |
| Lighthouse (mobile) | ≥ 95 performance, 100 accessibility |

Project images: WebP, lazy-loaded below the fold, explicit width and height. The rail must not cause layout work on scroll: one `scaleY` transform, no per-frame React re-renders (use motion values, not state).

## Content Needed From You

1. **Case study per project** (autoteambuild, rikugan, LAWCATOR): the problem, your approach, the result (numbers if possible), and your role. 3–5 sentences each.
2. A sharper **one-line bio** for the hero (optional; consider a shorter version of the current one).
3. **Status line** text, e.g. `open to internships · 2027`.
4. Any additional projects you want in Work. Keep the featured set to 3–6.

## Build Phases

Each phase is one PR-sized change and leaves the site deployable.

1. **Foundation:** motion tokens, `LazyMotion`, layout shell, chapter heading component with stage label, remove the old background layers and the theme toggle. Add Vitest + React Testing Library and a `test` script.
2. **Rail:** desktop rail with scroll-linked fill and node activation; mobile progress bar and stage label in the pill nav.
3. **Hero (`input`):** new hero with the entrance sequence and status line.
4. **Work + case study (`layer.1`):** new project cards, rail connectors, shared-layout expand, hash routing, mobile sheet, focus trap. Retires `ProjectsSection`/`MobileCardStack`, which also clears the two current lint errors in `ProjectsSection.tsx`.
5. **Story (`layer.2`):** merged timeline as rail sub-nodes; retires `sticky-timeline.tsx`.
6. **Toolkit + Contact (`layer.3`, `output`):** skill filter link, contact chapter, inference-complete line.
7. **`/resume/` page:** second Vite entry, print stylesheet.
8. **QA:** Playwright smoke tests, Lighthouse runs, real-device check on one Android and one iPhone. Update PRODUCT.md to reflect the new concept and dark-only launch.

## Testing

- Unit (Vitest + RTL): case-study open/close and hash sync, focus return, skill-filter logic, contact form validation, elapsed-time formatting for the output line, stage-label mapping.
- E2E (Playwright): open and close a case study, back button closes it, skill filter dims non-matching projects, contact form validation, reduced-motion mode; at mobile and desktop viewports.
- Manual: reduced-motion mode in OS settings, keyboard-only navigation, scroll smoothness on a low-end Android phone.

## Decisions

| # | Decision | Status |
|---|---|---|
| 1 | Concept | **Decided (2026-11-18): "Inference"** |
| 2 | Default theme | **Decided (2026-11-18): dark by default** |
| 3 | Toolkit interaction | **Decided (2026-11-18): skill → project filter link** |
| 4 | Light/dark toggle | **Decided (2026-11-18): deferred, add after launch** |

Notes on 2 and 4: launch dark-only, with no toggle in the UI. Keep the light tokens in `src/index.css` (the `.light` class mechanism stays) so the toggle can come back later without retheming. Light-theme contrast is not re-verified until the toggle returns. This temporarily departs from PRODUCT.md ("both themes maintained"); PRODUCT.md is updated in phase 8.
