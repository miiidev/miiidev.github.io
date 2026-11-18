# Portfolio Rebuild — "Assembly" in The Composing Room

Date: 2026-11-18
Status: Approved direction (Rev 2). Design contract: `.impeccable/surfaces/src-app-tsx.md`. Product record: `PRODUCT.md`.
Supersedes: `2026-11-18-portfolio-revamp-design.md` ("Inference") and its phase 1–3 branches.

## Revision History

- Rev 1: Assembly concept, full motion, dark base + safety orange.
- Rev 2: Impeccable direction round. Dark + single neon-style accent was flagged as an AI-default look; Assembly and full motion stayed pinned, the visual world was re-derived. The user chose **The Composing Room** (letterpress composing room). This spec now follows it.
- Rev 3 (phase 2): press primitives (set lines, lock, cursor) run on CSS transitions armed by IntersectionObserver, with the LOCK spring compiled to a CSS `linear()` easing. Content is visible by default and never waits on the Framer Motion chunk; only off-screen content is armed.
- Rev 4 (phase 4): Work scenes use CSS scroll-driven animations (`animation-timeline`, a named view timeline per forme, pinned with `position: sticky` on wide screens; per-part `view()` on phones). No JavaScript drives them; without support or with reduced motion the formes are shown finished. Proofs are a native `<dialog>` (focus trap, inert page, Escape, focus return) with View Transitions for the card-to-proof morph (instant where unsupported). Case-study `role` is optional and left empty until confirmed.

## Goal

A fresh-codebase, full-motion portfolio (cinematic scroll scenes plus tactile interaction, with some 3D) where the site visibly **assembles itself**, expressed as a letterpress composing room: words set from metal sorts, projects locked up and pulled as proofs. Content always readable; smooth on mid-range phones; calm version for reduced motion.

## Decisions

| Topic | Decision |
|---|---|
| Starting point | New codebase; old components, CSS and plans discarded |
| Data | Preserved: `src/data.ts`, photo + avatar, project screenshots |
| Stack | React + Vite + TypeScript + Tailwind + Framer Motion; React Three Fiber for 3D; cannon-es physics for the type-case toy |
| Concept (pinned) | Assembly |
| Motion (pinned) | Full: cinematic + interactive, including 3D |
| World (chosen) | The Composing Room |
| Build path | Code-led (no image generation); ambition lives in the direction contract |

## The World

Assembly maps onto the composing room's own sequence. That sequence is the **motion grammar** for the whole site: **drop, justify, lock, ink, pull**.

| Composing room | On the site |
|---|---|
| Sorts (single metal letters) | Letters of headings; skills in the type case |
| Composing stick | Where a heading line is set |
| Galley | Where finished lines stack: the Story timeline |
| Chase + quoins (lock-up) | A project being locked up as a forme |
| Inking roller + press | The scroll-driven transition into a project's proof |
| Proof sheet | The case study page |
| Proofreader's marks (vermillion) | Corrections, limits, focus and error states |
| Job ticket | The contact form |

### Palette (direction; exact tokens resolved in build, recorded in DESIGN.md)

| Role | Direction |
|---|---|
| Ground | Steel-galley gray (light, cool metal) |
| Type metal | Lead graphite: sorts, rules, body text |
| Committed ink | Ultramarine press blue: every impression and proof field, 30–50% of key surfaces (committed strategy, not an accent) |
| Marks | Vermillion, only for proofreader's marks and states |

Light ground, chosen from the scene: a recruiter in daylight at a desk or on a phone; proofs are read on the bed in shop light.

### Type

- Display: a metal-type gothic set tight (resolved in phase 1; avoid Impeccable's default-face list).
- Body: a sturdy text face from the same era/ethos.
- No monospace costume and no eyebrow labels or section numbers above headings (Impeccable craft floor). Dates and figures use the text face's tabular numerals. Faces are self-hosted.

## Information Architecture

| Section | World | Content |
|---|---|---|
| Hero | Composing stick | Name set from sorts; role, status ("CS @ IIUM · graduating 2030"); "Pull the first proof" (work), "Talk" |
| Work | Formes on the bed | One forme per project; each pulls into its proof (case study) |
| Story | Galley | Education, experience, achievements as set lines stacked in a galley |
| Toolkit | Type case | Skills as sorts in compartments; physics toy + accessible list |
| Contact | Job ticket | Form (Formspree) + email, GitHub, WhatsApp |
| `/resume/` | (outside the world) | Plain, printable, no motion |

Raises kept from the round: every project shows its real state (live, offline tool, archived); each chapter opens with a set slug line; each case study keeps a "limits" line; the type-case toy uses real physics; annotations pin to parts on leader lines.

## Motion Inventory

Each item: desktop, **mobile**, **reduced motion**.

### Global
- Smooth scroll (Lenis): desktop `pointer: fine` only; off on touch and reduced motion.
- Cursor: native cursor stays; a small follower that becomes a "composing" caret over text links, a "pull" handle over formes, a "grab" over sorts. Desktop only; static under reduced motion.
- Chapter headings are themselves the set line: each heading is set letter by letter (drop, justify); no separate label above it. Mobile: per word. Reduced: shown.
- Signature spring: the "lock": fast and critically damped (stiffness 900, damping 60), so sorts snap in and stop dead with no bounce (Impeccable flags bounce and elastic easing). Fallback where CSS linear() is unsupported: exponential ease-out.

### Hero (signature first viewport)
- 3D metal sorts (React Three Fiber, mirrored letters on cast bodies) drop into a composing stick spanning the upper third, justify, then the line flips to its ultramarine printed impression at ~10vw.
- The **real heading text is in the DOM from first paint** (the 3D sits over/behind it and hands off), so LCP never waits on WebGL.
- Mobile: 2D version (CSS/DOM sorts dropping and flipping), no WebGL. Reduced: printed impression only.

### Work (main cinematic moment: the proof pull)
Per project, desktop pinned scene (~150vh):
1. **Drop**: parts (screenshot, title, tags, state) fall into a chase.
2. **Lock**: quoins tighten; parts snap square.
3. **Ink**: a roller passes over the forme (scroll-scrubbed).
4. **Pull**: the proof sheet peels up and becomes the readable card; leader-line annotations pin to parts.
- Click or keyboard opens the full **proof** (case study): shared-element morph, `#work/<slug>`, back/Esc close, focus trap.
- Mobile: no pinning; each forme inks and pulls once as it enters view; proof opens as a full-screen sheet with swipe-down. Reduced: static proofs; open with a fade.

### Story
- Lines set into a galley as you scroll: as built, each slides in from the right (slid off the stick into the galley) and locks against the rail, which takes ink at the reader's position. Mobile same (transforms only). Reduced static.

### Toolkit (main interactive moment)
- A 3D type case: skills are sorts you can pick up, toss, and drop into a composing stick to "set" a word (Rapier physics, React Three Fiber). Lazy-loaded near the section; paused off-screen.
- Accessible parity: a visible grouped list of the same skills; sorts are `aria-hidden`.
- Mobile/weak GPU: 2D DOM version (drag sorts between compartments). Reduced: static case.

### Contact
- Job ticket form; fields lock into place once. Primary action has a firm press (no magnetic gimmick unless it fits the world). On send: the ticket is stamped (vermillion mark) and filed.
- As built (phase 7): a proof-paper ticket dated today, three ruled fields (name, reply email, the job) with visible labels; validated on send (marks tied to their fields, focus to the first); posted as JSON to Formspree with a hidden honeypot (Formspree discards filled ones), a 15 s timeout; server wording never shown. A hint states the message minimum up front; editing a field clears its mark. Sending disables Send (and is announced); filed locks the fields, stamps FILED, thanks the visitor by name and moves focus to "Write another"; a failure keeps the words and offers the email. Recommended in the Formspree dashboard: spam filtering on, submissions restricted to miiidev.github.io. Direct lines (email, GitHub, WhatsApp, Résumé) beside it. Validation is hand-written (three fields; no schema library for ~1 kB of rules).
- `/resume/`: a second Vite page sharing the colour tokens (`src/styles/tokens.css`) and data, no motion, no world. One column on proof paper on screen; prints (or saves as PDF) to a single white A4 page without its buttons.

## 3D Plan

As built (phase 3b):
- **Hero still life** (`src/three/`): a steel composing stick holding cast sorts of the handle "miiidev", mirrored as real type and face-inked in the page's exact `--color-ink` (unlit faces). Sorts drop and lock with the same critically damped curve as the 2D line, the sliding knee justifies, the faces ink as the roller position passes. Pointer parallax tilt; hovered sorts lift; cursor shows "grab". Sits beside the bio on wide screens; the name stays in the DOM.
- **Gate:** full tier and at least 64rem wide. Full tier now requires WebGL2 on **real graphics hardware**: software rasterisers (SwiftShader, llvmpipe, Microsoft Basic Render) count as no WebGL, so machines without a usable GPU get the flat tier instead of a CPU-bound canvas.
- **Loading:** React Three Fiber + three, one lazy chunk (~246 kB gzip, larger than the first estimate because Fiber imports the whole three namespace), requested only when the gate passes; its slot is reserved at first render (no layout shift). Lit by a procedural RoomEnvironment (no downloads). Renders on demand (frames only while something moves; pointer movement wakes it) and only while on screen, on the default (not high-performance) GPU; per-frame sequence steps are capped so a shader-compile stall delays the animation rather than skipping it. WebGL or chunk failure leaves the slot empty.
- **Toolkit (phase 6), as built:** 3D type case with **cannon-es** physics instead of Rapier (pure JS, ~26 kB gzip for the case chunk vs ~600–700 kB for Rapier's WASM). Skill blocks drop in on first sight, tumble and stack; grab one (a pivot constraint to an invisible hand following the pointer) and let go to throw it. Same gate (full tier, wide screen) and loading rules; three + Fiber are a shared chunk with the hero. Elsewhere a draggable 2D case (blocks spring back), still under reduced motion; the skill list is always shown beside it.

## Performance Budget

| Metric | Target |
|---|---|
| Initial JS (gzip) | ≤ 140 kB; 3D and physics in lazy chunks |
| LCP (mobile, 4G) | < 2.0s, never blocked by WebGL |
| CLS | < 0.05 |
| INP | < 200ms |
| Scroll | no long frames > 50ms on a mid-range Android (4× CPU throttle) |

Rules: transform and opacity for DOM motion; scroll-linked work via motion values; 3D canvases pause when off-screen; no animated `filter: blur`.

## Accessibility

- Real text in the DOM for every heading; letter spans and 3D are `aria-hidden`.
- Nothing only reachable through a toy; keyboard access to proofs.
- WCAG AA contrast (verify ink on ground and marks on ground in phase 1); 44px targets; visible focus (vermillion proof-mark ring).

## Codebase

- Feature folders: `src/features/{hero,work,story,toolkit,contact}`; shared world primitives in `src/press/` (sorts, stick, slug, lock spring, cursor, smooth scroll); 3D in `src/three/` (lazy).
- Tests from day one: Vitest + Testing Library, Playwright (desktop + mobile), coverage ≥ 80%.
- Impeccable: read `craft-floor.md` before UI edits; run its detector on changed UI at the end of each phase; finish with the finish reviewer and DESIGN.md.

## Build Phases

1. **Scaffold**: fresh app, design tokens and faces, Lenis, LazyMotion, data port, tests, plain content in every section, base nav.
2. **Press primitives**: sort/slug setting, lock spring, cursor, capability gate (2D/3D/reduced).
3. **Hero**: composing stick (2D first, then 3D layer).
4. **Work**: formes, proof pull, case-study proofs, routing.
5. **Story**: galley.
6. **Toolkit**: type case (2D + 3D physics).
7. **Contact + `/resume/`**.
8. **Finish**: e2e, performance, Impeccable finish review, DESIGN.md.
   - As built (phase 8):
     - **Performance:** the first load is ~96 kB JS and ~11 kB CSS gzip. Budgets of 110 kB and 14 kB are enforced in `e2e/performance.spec.ts`, along with no 3D or motion chunk at first load, CLS < 0.1 and LCP < 2.5 s on a local preview. The 3D chunk (~244 kB gzip; Fiber imports the whole three namespace) loads only on capable wide desktops; shrinking it stays an open option.
     - **Finish review** (Impeccable reviewer, run through its fallback instructions because the dedicated agent is not installed; two rounds):
       - Fixed: an empty pinned chase mid-scroll, eyebrow lines above titles, hard offset shadows, the full-height ink side stripe (now a galley tray with an ink slug), the phone gutter, the first-viewport spacing, and a layout-bound slug animation (now translate).
       - Kept by citation: the visible skill list (accessible parity).
       - Open for the owner: the first forme just below the fold at 1440×900, the case-study text, and two data typos.
     - **DESIGN.md** and `.impeccable/design.json` record the built system.

## Content Needed

1. Case study per project: problem, approach, result, role, and one limit. Drafted from READMEs until replaced.
2. Each project's state (live / offline tool / archived) and year.
