---
name: miiidev
description: Ahmad Syahmi's portfolio, hand-set from metal type and pulled as proofs.
colors:
  ground: "#c7cbcf"
  ground-deep: "#b6bbc0"
  paper: "#f1f2f0"
  lead: "#23262a"
  lead-soft: "#4a4f55"
  rule: "#8d9399"
  ink: "#1e3bd6"
  ink-deep: "#1630a8"
  mark: "#c8321c"
  mark-text: "#9c2412"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Libre Franklin Variable, sans-serif"
    fontSize: "clamp(3rem, 9vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Libre Franklin Variable, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque Variable, Libre Franklin Variable, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    letterSpacing: "-0.025em"
  subtitle:
    fontFamily: "Bricolage Grotesque Variable, Libre Franklin Variable, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
  body:
    fontFamily: "Libre Franklin Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Libre Franklin Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    fontFeature: "\"tnum\""
  action:
    fontFamily: "Libre Franklin Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
rounded:
  none: "0px"
  mark: "2px"
  roller: "8px"
spacing:
  gutter-phone: "1.25rem"
  gutter: "2rem"
  stack: "1.5rem"
  heading-gap: "2.5rem"
  section: "5rem"
  touch: "44px"
  container: "72rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "{spacing.touch}"
  button-primary-hover:
    backgroundColor: "{colors.ink-deep}"
    textColor: "{colors.paper}"
  button-secondary:
    textColor: "{colors.lead}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "{spacing.touch}"
  button-secondary-hover:
    textColor: "{colors.ink}"
  button-send:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "{spacing.touch}"
  button-send-hover:
    backgroundColor: "{colors.ink-deep}"
  nav-link:
    textColor: "{colors.lead}"
    rounded: "{rounded.none}"
    padding: "0 0.75rem"
    height: "{spacing.touch}"
  nav-link-current:
    textColor: "{colors.ink}"
  input-ticket:
    textColor: "{colors.lead}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.125rem"
    height: "{spacing.touch}"
  ticket:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "2rem"
  proof-sheet:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "2rem"
  chase:
    backgroundColor: "{colors.ground-deep}"
    rounded: "{rounded.none}"
    padding: "14px 18px"
  case-block:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 0.9rem"
    height: "{spacing.touch}"
---

# Design System: miiidev

## Overview

**Creative North Star: "The Composing Room"**

The portfolio is hand-set from metal type and pulled as proofs. Every surface is a piece of a working letterpress shop: a steel galley ground, lead-graphite sorts and rules, sheets of proof paper, and one ultramarine press ink that carries every impression. The site visibly builds itself from parts, and the motion grammar is the shop's own: drop, justify, lock, ink, pull. Sorts fall into a composing stick, quoins lock a forme in its chase, a roller passes, a sheet peels up as the proof.

Density is calm and editorial: one wide column (72rem) of generous sections, square corners throughout, weight carried by heavy type and lead rules rather than by fills or shadows. Colour is committed and scarce: the gray ground does almost all the work, ink is the single voice, and vermillion appears only as a proofreader's mark. The world refuses the dark developer portfolio: hero over a card grid with a neon accent.

Motion demonstrates craft but never hides content. Every animated piece rests in its finished state; the motion plays only where the browser supports it and the visitor allows it, and three tiers (full, flat, calm) decide how much plays.

**Key Characteristics:**
- Steel-gray ground (not white, not dark), proof-paper sheets laid on it.
- One ink: ultramarine for every impression, link and primary action.
- Vermillion only as a proofreader's mark: focus, errors, limits, the filed stamp.
- Tight, heavy grotesque display set like metal type; a plain sans for reading.
- Square corners, lead rules, stacked edges as heavier bottom borders.
- Shop-floor components: composing stick, chase and quoins, proof sheet, galley, type case, job ticket.
- Resting state is the finished state; motion is a replay of how it was made.

## Colors

A cool steel-and-lead neutral field with one committed ultramarine ink and a vermillion held back for marks.

### Primary
- **Ultramarine Press Ink** (`ink`): every impression. The printed name in the stick, project and proof titles, the key fact on each proof sheet, primary action fills, text links, the current nav item, type-case block faces, selection highlight, caret, the rollers and the galley's ink slug.
- **Pressed Ink** (`ink-deep`): the same ink under pressure. Hover and pressed state of ink fills and links; the tint of the primary press's soft shadow.

### Secondary
- **Proofreader's Vermillion** (`mark`): marks only. The focus ring, the invalid-field underline, the filed-ticket stamp's border, the grab cursor frame.
- **Vermillion Text** (`mark-text`): vermillion when it must be read. Error messages, the "Limits" heading in a proof, the stamp's lettering.

### Neutral
- **Steel Galley** (`ground`): the page ground, both navs, the type-case compartments.
- **Galley Bed** (`ground-deep`): recessed metal. The chase interior, the type-case frame, the scrollbar track, the stick rail's lit edge.
- **Proof Paper** (`paper`): sheets laid on the metal. Proof sheets, the proof dialog, the job ticket, type-case block faces, text on ink.
- **Type Metal** (`lead`): body text, headings, every structural rule and frame (chase, knees, rails, quoins, borders).
- **Worn Lead** (`lead-soft`): secondary text. Dates, periods, status lines, tag lists, hints, annotations.
- **Hairline** (`rule`): decorative leads between galley slugs and the drag-handle bar. Never text.

### Named Rules
**The One Ink Rule.** Ultramarine is the only colour that prints. If something is an impression, a link, or the primary action, it is ink; nothing else on the page is coloured.

**The Proofreader's Mark Rule.** Vermillion marks, it never decorates. It appears for focus, error, limits left standing and the filed stamp, and never as an accent, a fill or a call to action.

**The Hairline Is Not Text Rule.** `rule` fails text contrast by design and is reserved for decorative leads. Secondary text is always `lead-soft`. Contrast pairs are verified in `src/lib/color.test.ts`.

## Typography

**Display Font:** Bricolage Grotesque Variable (with Libre Franklin Variable, sans-serif)
**Body Font:** Libre Franklin Variable (with ui-sans-serif, system-ui)

**Character:** A heavy, slightly irregular grotesque set tight like metal gothic, against a sober American grotesque for reading. Display is always extrabold and negatively tracked; reading text is never tracked.

### Hierarchy
- **Display** (800, clamp(3rem, 9vw, 6rem), 0.95): the name in the composing stick, in ink. Stacked word per line on phones, one line from 48rem.
- **Headline** (800, clamp(2.25rem, 5vw, 3.75rem), 0.95): section headings, each set from sorts as it arrives; in lead.
- **Title** (800, 1.875rem on phones to 3rem from 40rem, tracking -0.025em): project titles on proof sheets and the proof dialog, in ink. Smaller extrabold steps (1.5rem ticket head, 1.25rem group heads, 1.125rem proof sections) follow the same face and weight.
- **Subtitle** (Bricolage 700, 1.5rem, 1.875rem from 40rem on the hero role): the role line under the name and the key fact on each proof sheet.
- **Body** (400, 1.125rem, 1.625): bios, descriptions and notes, capped at 46 to 65ch.
- **Label** (500, 0.875rem, tabular numerals): years, periods, dates, status lines, tag lists; in `lead-soft`.
- **Action** (600, 0.875rem to 1rem): buttons and nav links; the nav brand is the display face at 800.

### Named Rules
**The Metal Type Rule.** Display text is Bricolage at 800 with negative tracking (-0.025em to -0.035em) and line height 0.95, and it never exceeds 6rem.

**The Title Leads Rule.** A title stands first. Year, state and period follow it as a tabular `lead-soft` label line; nothing is set above a title to announce it.

**The Two Faces Rule.** The build carries two faces, display and reading. Small labels are the reading face with tabular numerals, never a third face.

## Layout

One centred column, `max-width: 72rem`, with a 1.25rem gutter on phones and 2rem from 40rem. Sections stack with 5rem vertical padding; each opens with its set headline and a 2.5rem gap. Within a section, content stacks on a 1.5rem rhythm (1rem and 0.25rem for tight pairs, 2.5rem before actions).

Breakpoints are 40rem (padding steps up, galley widens), 48rem (sticky top nav replaces the fixed bottom nav; the stick sets on one line; the proof becomes a centred 60rem sheet), and 64rem (two-column formes; the hero gains the 3D still life on the full tier). Formes pin for a stretch of scroll only at 64rem wide and 44rem tall; otherwise each part plays as it enters view.

Two-column splits use `minmax(0, …)` tracks so long names never widen the page: forme 1.15fr / 1fr, toolkit and contact 0.8fr / 1.2fr. On phones the nav is fixed to the bottom with safe-area padding, and scroll padding keeps anchors clear of it.

The résumé (`src/resume/`) is a scoped exception: it shares the colour and font tokens but is a plain, print-first page with no motion and none of the shop-floor components.

## Elevation & Depth

Depth is physical, not ambient. Surfaces are flat sheets and metal laid on a flat ground; thickness is shown as a heavier bottom edge, recess as a darker bed with an inset shadow. Real shadows are few, soft, and negatively spread so they sit under the object rather than haloing it, tinted with lead or ink, never black.

### Shadow Vocabulary
- **Proof lift** (`box-shadow: 0 22px 36px -24px rgb(35 38 42 / 0.55)`): under the proof sheet, which has been pulled off the forme.
- **Held sort** (`box-shadow: 0 10px 18px -8px rgb(35 38 42 / 0.55)`): a type-case block while it is being dragged.
- **Press ledge** (`box-shadow: 0 8px 14px -8px rgb(22 48 168 / 0.7)`, pressed `0 2px 4px -2px rgb(22 48 168 / 0.7)` with a 2px drop): the primary press (Send) sitting on its ledge.
- **Compartment recess** (`box-shadow: inset 0 2px 4px rgb(35 38 42 / 0.25)`): inside each type-case compartment.
- **Rail edge** (`box-shadow: inset 0 1px 0` galley bed): the lit top edge of the stick's steel rail.
- **Dialog backdrop** (`rgb(35 38 42 / 0.55)`): lead wash behind an open proof.

### Named Rules
**The Stacked Edge Rule.** A thing with body (a sort, a pad of tickets) shows its thickness as a heavier bottom rule, 1px sides and a 3px bottom, not as an offset shadow.

**The Soft Shadow Rule.** Every shadow has blur and a negative spread. A shadow is a response to lift or pressure (pulled, held, pressed), never decoration at rest.

## Shapes

Square. Every card, sheet, frame, field and button has 0 radius; corners belong to cut metal and paper. The only rounding is functional: the 2px focus-ring corner and drag-handle bar, and the 8px ends of the ink roller (a cylinder seen from above). Frames are lead: 1px for paper edges and fields, 3px for iron (chase, type case, stamp). Quoins are clipped wedges; the galley is a 2px rail with 5px lead bars at head and foot.

## Components

### Buttons
Firm and printed: a block of ink or a ruled outline, never a pill.
- **Shape:** square corners (0px), 44px minimum height.
- **Primary:** ink fill, paper text, 600 weight, 0 1.25rem padding. "See the work", "Read the proof".
- **Hover / Focus:** fill deepens to `ink-deep` over 150ms; focus is the 2px vermillion ring, 3px offset.
- **Secondary:** 1px lead border, lead text; border and text turn ink on hover. "Get in touch", the proof's close.
- **Send (the primary press):** ink fill on its soft ink-tinted ledge; on press it drops 2px and the shadow compresses (80ms, press easing). Disabled while sending at 0.75 opacity.

### Cards / Containers
There are no generic cards; each container is a shop object.
- **Proof sheet:** paper, 1px lead border, 0 radius, 1.25rem padding (2rem from 40rem), proof-lift shadow. Holds the title in ink, the label line, description, key fact, tags and the action.
- **Chase:** galley-bed fill inside a 3px lead frame, 14px 18px padding, two lead quoins clipped as wedges on the inner sides; holds the screenshot in a 1px lead edge.
- **Job ticket:** paper slip, 1px lead border with a 3px bottom edge, 1.25rem / 2rem padding, a ruled head with the issue date.

### Inputs / Fields
- **Style:** written on a rule. Transparent, no box, a 1px lead bottom border, 0 radius, 1.125rem text, 44px minimum height; the label sits above in 600.
- **Focus:** the vermillion ring; hover turns the rule ink.
- **Error / Read-only:** error is a 2px vermillion rule with a `mark-text` message below; read-only (after filing) is a dotted rule.

### Navigation
- **Style:** the ground colour with a single lead rule against the page; sticky on top from 48rem (rule below), fixed to the bottom on phones (rule above). Links are 0.875rem 600 in lead, 44px tall; the current section is ink with a 2px underline; hover turns ink. The brand on the left is the name in the display face at 800.

### Composing Stick (signature)
The hero name set in a stick: a lead rail with a lit edge, a fixed knee and a sliding knee, hugging the line with a short tail. Sorts drop and lock with the LOCK spring, the sliding knee justifies the line, then an ink roller passes and each sort turns from lead to ink. Readable throughout; resting state is the inked line.

### Forme to Proof (signature)
Each project is a forme: parts drop into the chase on the approach, quoins lock, a roller passes and wipes the greyed screenshot to colour, and the proof sheet peels up. Annotations hang off the forme on 2.5rem lead leader lines. Opening the proof is a view transition from the sheet into a full proof (paper, 60rem centred from 48rem, swipe-to-close handle on phones) whose "Limits" stay standing in vermillion text.

### Galley (signature)
The story is a galley tray: a 2px lead rail with lead bars at head and foot, slugs separated by hairline leads, each slug sliding in from the right and locking. A short ink slug (5px by 2.5rem) rides the rail to mark the reader's place and rests at the foot.

### Type Case (signature)
Skills as sorts in a case: a 3px lead frame on the galley bed, recessed ground compartments, and paper blocks with ink faces in the display face at 800 and a 3px stacked bottom edge. Blocks drag and spring back with the LOCK easing; the full tier swaps in a 3D case with real physics. A visible grouped skill list always sits beside it.

### Motion
- **LOCK spring:** critically damped (stiffness 900, damping 60, mass 1), no bounce, compiled at startup to a CSS `linear()` easing and duration (`--lock-ease`, `--lock-dur`; 500ms cubic fallback). Used for every drop, lock, spring-back and the stamp.
- **Press easing:** `cubic-bezier(0.16, 1, 0.3, 1)` for state transitions, the proof panel, view transitions and the cursor.
- **Scroll-driven:** formes and the galley are CSS scroll-driven, gated by `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`, screen only. Without either, they are shown finished.
- **Tiers:** full (3D and all motion), flat (2D motion, no WebGL), calm (no movement). 3D appears only on the full tier at 64rem or wider, in slots reserved at first render.

## Do's and Don'ts

### Do:
- **Do** keep ultramarine (`ink`) as the only printing colour: impressions, links, primary actions, the current nav item.
- **Do** reserve vermillion for marks: focus ring, errors, limits, the filed stamp.
- **Do** set display type in Bricolage at 800, tight (-0.025em to -0.035em, line height 0.95), no larger than 6rem.
- **Do** put year, state and period after the title, as a 0.875rem tabular `lead-soft` line.
- **Do** show thickness with a heavier bottom rule (1px sides, 3px bottom) and keep corners square.
- **Do** keep shadows soft, negatively spread and lead- or ink-tinted, and only for lift or pressure.
- **Do** make the resting state the finished state; gate scroll-driven motion behind `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`.
- **Do** use the critically damped LOCK spring for drops and locks; keep 44px touch targets.

### Don't:
- **Don't** build the dark developer portfolio: a dark ground, a hero over a card grid, a neon accent.
- **Don't** set eyebrows or kickers (year, state or category) above a title.
- **Don't** use hard, zero-blur offset shadows; thickness is a stacked bottom edge.
- **Don't** run a full-height ink stripe down the side of a section; the galley marks place with a short ink slug on a lead rail.
- **Don't** use bounce or elastic easing; the lock stops dead.
- **Don't** use vermillion as an accent, fill or call to action, or `rule` for text.
- **Don't** round cards, sheets, fields or buttons.
- **Don't** hide content behind motion; nothing waits on an animation to be readable.
