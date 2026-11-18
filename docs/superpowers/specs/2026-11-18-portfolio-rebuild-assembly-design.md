# Portfolio Rebuild — "Assembly"

Date: 2026-11-18
Status: Draft (direction decided by user; pending review of this spec)
Supersedes: `2026-11-18-portfolio-revamp-design.md` ("Inference") and its phase 1–3 branches.

## Goal

Rebuild the portfolio from a **fresh codebase** as a **full-motion** site: cinematic scroll scenes plus tactile interactions, unified by one concept, **Assembly**. Motion is a headline feature, but content is always readable, the site stays smooth on mid-range phones, and visitors who prefer reduced motion get a calm version.

## Decisions (user-validated, 2026-11-18)

| Topic | Decision |
|---|---|
| Starting point | New codebase; old components, CSS and the Inference plan are discarded |
| Data | Preserved: `src/data.ts` (incl. status line), avatar + original photo, project screenshots (WebP + PNG) |
| Stack | React + Vite + Tailwind + Framer Motion (same as before) |
| Motion level | Full motion |
| Motion type | Cinematic (scroll-driven) **and** interactive (cursor + physics) |
| Concept | **Assembly**: the site builds itself from parts |
| Mood | Dark base, new accent |
| Accent | **Safety orange `#FF6A1A`** |

## Concept: Assembly

You build things, so the site visibly **builds itself**. Every motion is a part moving into place:

- **Type assembles:** headings arrive as scattered letters that fly in and snap into the word.
- **Scenes assemble:** each project is built from its layers (screenshot, UI fragments, labels, tags) that slide in and lock together as you scroll.
- **Parts are physical:** skills are blocks you can drag, fling and stack.
- **Snapping:** things settle with a short, firm spring and a tiny overshoot, like a part clicking into a socket. This "click" is the signature feel.

Disassembly is the reverse: scrolling back up lets parts loosen slightly, never fully scatter (content must stay legible).

## Information Architecture

| # | Section | Content |
|---|---|---|
| 00 | Hero | Name assembles from letters; role, bio, status line ("CS @ IIUM · graduating 2030"), View work / Talk |
| 01 | Work | One pinned, scroll-driven scene per project; each opens a full case study |
| 02 | Story | Timeline: education, experience, achievements, built up piece by piece |
| 03 | Toolkit | Physics playground of skill blocks, with an accessible list alongside |
| 04 | Contact | Form (Formspree), email, GitHub, WhatsApp; magnetic actions |
| — | `/resume/` | Plain, printable, no motion |

## Motion Inventory

Each item lists its desktop behaviour, its **mobile** version, and its **reduced-motion** version.

### Global

| Effect | Desktop | Mobile | Reduced motion |
|---|---|---|---|
| Smooth (inertial) scroll — Lenis | On | Off (native touch scroll is already smooth; Lenis on touch feels wrong) | Off |
| Custom cursor: follower ring that grows over links, shows "drag" over blocks, "open" over projects. Native cursor stays visible | On (`pointer: fine` only) | None | Ring kept, no lag/morph |
| Section transitions: each section's title assembles as it enters | On | On, fewer letters animated (per-word) | Fade in |
| Snap spring (signature) | stiffness 600, damping 28 (small overshoot) | Same | Instant |

### 00 Hero

- Letters of the name start scattered (random offset, rotation) and snap together on load in ~700ms. Plays on first paint: implemented with CSS/WAAPI so it does not wait for JS chunks.
- As you scroll away, the name **disassembles slightly** (letters drift 0–24px), scrubbed by scroll.
- Role and bio rise in after the name; status line types in.
- Mobile: same, with smaller offsets. Reduced: everything visible, no movement.

### 01 Work (main cinematic moment)

For each project, a **pinned scene** (~150vh of scroll):
1. The frame (empty card outline) appears.
2. The screenshot slides into the frame and locks (snap).
3. UI fragments (tags, a key metric, the one-line summary) assemble around it.
4. Problem → Approach → Result lines reveal beside it as you keep scrolling.
5. The scene hands off to the next project (the finished card shrinks into a "built" stack in the corner, then the next frame appears).

Interaction on top:
- Cards **tilt toward the cursor** (max 6°) on desktop.
- Clicking a scene/card opens the **case study** with a shared-element morph (card grows into the full page). URL `#work/<slug>`, back button closes, Esc closes, focus trapped and returned.
- Mobile: no pinning (pinning fights touch scroll). Each project is a normal card whose layers assemble once as it enters view; case study opens as a full-screen sheet with swipe-down to close.
- Reduced motion: static cards; case study opens with a fade.

### 02 Story

- Timeline line draws downward as you scroll; each entry is a block that **slides in and clicks** onto the line.
- Mobile: same (cheap: transforms only). Reduced: static timeline.

### 03 Toolkit (main interactive moment)

- Physics playground: one block per skill (icon + name), dropped in from above when the section enters view. Drag, fling, stack. Blocks collide with each other and the container walls.
- Engine: **Matter.js**, lazy-loaded only when the section approaches the viewport (keeps it out of the initial bundle). Runs only while the section is visible (paused off-screen).
- Mobile: same playground with fewer, larger blocks and a shorter container; touch drag works; page scroll is never captured outside a block.
- **Accessible parity:** a visible grouped list of the same skills sits beside/below the playground (blocks are `aria-hidden`). Keyboard users get the list; nothing is only in the toy.
- Reduced motion: no physics; blocks render as a static stacked arrangement.

### 04 Contact

- **Magnetic buttons**: primary actions pull toward the cursor within ~60px and spring back.
- Heading assembles; form fields slide in and click into place once.
- Successful send: the form "disassembles" into a confirmation (parts fly off, a single "Sent" block snaps in).
- Mobile: no magnetic effect. Reduced: plain states.

## Visual System

| Token | Value | Use |
|---|---|---|
| `--color-base` | `#0B0C0E` | page |
| `--color-surface` | `#15171B` | cards, blocks |
| `--color-raised` | `#1E2126` | hover, sheets |
| `--color-line` | `#2A2E35` | borders, rails |
| `--color-ink` | `#EDEEF0` | text |
| `--color-muted` | `#9AA1AC` | secondary text |
| `--color-accent` | `#FF6A1A` | safety orange: actions, snap highlights, cursor |
| `--color-accent-ink` | `#0B0C0E` | text on orange |

Contrast: accent on base ≈ 6.8:1, muted on base ≥ 4.5:1 (verify in phase 1).

Type:
- Display: **Bricolage Grotesque** (characterful, works letter-by-letter).
- Body: **Geist**. Labels and data: **Geist Mono**.
- Hero name: `clamp(3rem, 10vw, 7.5rem)`.

Texture: a faint construction grid on the base (very low contrast, static) and orange "registration marks" (small corner brackets) on frames being assembled. No glows except on the cursor and active snaps.

## Libraries

| Library | Why | Loading |
|---|---|---|
| Framer Motion | scroll-linked values, springs, shared layout, drag | `LazyMotion` + async `domMax` |
| Lenis | inertial smooth scroll on desktop | small; init only on `pointer: fine` and no reduced motion |
| Matter.js | toolkit physics | dynamic import near the Toolkit section |

No GSAP: Framer Motion's `useScroll` + CSS `position: sticky` covers pinning and scrubbing for this scope.

## Performance Budget

| Metric | Target |
|---|---|
| Initial JS (gzip) | ≤ 140 kB (physics and case-study code lazy) |
| LCP (mobile, 4G) | < 2.0s |
| CLS | < 0.05 |
| INP | < 200ms |
| Frame rate | 60fps on desktop; no long frames > 50ms during scroll on a mid-range Android (Chrome, 4× CPU throttle) |

Rules: animate `transform` and `opacity` only; no animated `filter: blur`; scroll-linked work via motion values, never React state per frame; physics paused off-screen.

## Accessibility

- Every split-text heading keeps its real text: `aria-label` on the heading, letter spans `aria-hidden`.
- Nothing is only available through a toy (Toolkit has its list; case studies are reachable by keyboard).
- Custom cursor never replaces the native cursor.
- `prefers-reduced-motion` gives the calm version described per section.
- WCAG AA contrast, 44px touch targets, visible focus rings (orange), semantic landmarks.

## Codebase

Fresh Vite + React + TypeScript app on branch `rebuild/assembly`:
- Feature folders: `src/features/{hero,work,story,toolkit,contact}`, shared motion primitives in `src/motion/` (split text, snap, magnetic, tilt, cursor, smooth scroll).
- `src/data.ts` ported as-is; projects gain `slug` and `caseStudy` fields.
- Tests from day one: Vitest + Testing Library (unit), Playwright (e2e, desktop + mobile), coverage ≥ 80%.

## Build Phases

Each phase leaves the site deployable.

1. **Scaffold:** fresh app, tokens, fonts, Lenis, LazyMotion, data port, test setup, base layout and nav.
2. **Motion primitives:** split-text assemble, snap spring, magnetic, tilt, custom cursor (each with reduced-motion and mobile variants, unit-tested).
3. **Hero.**
4. **Work:** pinned scenes (desktop), assembling cards (mobile), case study morph/sheet, hash routing, focus trap.
5. **Story.**
6. **Toolkit:** Matter.js playground (lazy), list parity.
7. **Contact + `/resume/`.**
8. **QA:** e2e flows, Lighthouse, throttled-CPU scroll check, real devices (one Android, one iPhone).

## Content Needed

1. **Case study per project** (autoteambuild, rikugan, LAWCATOR): problem, approach, result (numbers if possible), your role. Drafts from the GitHub READMEs will be used until you replace them, and are marked for review in `src/data.ts`.
2. One **key metric** per project for the assembling scene (e.g. "3 forensic signals", "478 face landmarks"). Drafts from READMEs are fine to start.
