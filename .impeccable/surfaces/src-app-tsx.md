---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["index.html"]
---

# Surface brief: portfolio home (single page)

## Scope and mode
The whole single-page portfolio (hero, work, story, toolkit, contact) plus case-study overlays. Mode: Experience. The plain /resume/ page is out of scope for this world (no motion, print-first).

## Audience, job, action
Recruiters skimming on phones for fit; developer peers judging craft; collaborators. Action: open a project's proof, then send a job ticket (contact). Proof: three real projects and their READMEs. Constraint: pinned Assembly concept and full motion with some 3D; GitHub Pages static.

## Direction contract
THESIS: The portfolio is hand-set from metal type and pulled as proofs. It refuses the dark developer portfolio: hero over a card grid with a neon accent.

OWN-WORLD: Steel-galley gray ground, lead-graphite sorts and rules, ultramarine press ink as the committed colour carrying every impression and proof field, vermillion only for proofreader's marks. Metal-type gothic display set tight; mono only for galley slugs. Components are sorts, composing sticks, galleys, chases, quoins and proof sheets.

STORY: The visitor watches the name being set, sees each project locked up and pulled as a proof, reads the proof with its limits left standing, then fills a job ticket to get in touch.

FIRST VIEWPORT: A full-width composing stick across the upper third; 3D sorts drop and justify "Ahmad Syahmi", then flip to an ultramarine impression at about 10vw. Role and status set smaller, left-aligned beneath. Actions "Pull the first proof" (work) and "Talk", bottom left. The edge of the first forme shows below the fold.

FORM: Composing room, position 4 of my grounded list, seed:b9b663298fc66cdd. Signature interaction: forme to proof, a scroll-driven lock-up, an inking roller pass, and the sheet peeling into the case study. Motion grammar: drop, justify, lock, ink, pull.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Raises kept from declined challengers
- Six-pack: every project part carries its real state (live, offline tool, archived) as well as its name.
- Title card: each chapter opens with one set slug line that announces it.
- Ice press: each case study keeps a "limits" line, left standing.
- Gravity garden: the type-case toy uses real physics under direct manipulation.
- Tensegrity: annotations pin to the parts they explain on leader lines.

## Memorable moment
The proof pull: a locked forme is inked by a roller pass and the sheet peels up into the case study.

## Build notes (agreed deviations from the contract)
- Hero sorts are set upright and readable, not mirrored: PRODUCT.md requires content readable without waiting. The type-to-print story is carried by drop, justify (sliding knee) and an ink roller pass instead. Mirrored type appears only in the 3D still life (phase 3b).
- The stick hugs the line (stacked words on phones, one line from tablet up) instead of running full width; the name is set at clamp(3rem, 9vw, 6rem) because the craft floor caps display type at 6rem.
- Hero actions read "See the work" and "Get in touch" (clearer link names, from review) instead of "Pull the first proof" and "Talk"; the nav keeps the short label "Talk".
- The LOCK spring is critically damped (no bounce): Impeccable's detector flags bounce and elastic easing.

- Finish review (2026-11-18), applied: forme parts drop on the approach (no empty pinned chase); year and state follow the title (no eyebrows); stacked edges are heavier bottom rules, not hard offset shadows; the galley is a tray (head, foot, 2px lead rail) with an ink slug marking the reader's place instead of a full-height ink bar; the stick stays inside the phone gutter; hero and Work spacing tightened, larger still life.
- Toolkit keeps a visible grouped skill list beside the case: required for accessible parity by the design spec (Toolkit section), not an addition.

## Unresolved
- Exact tokens and faces are resolved in the build and recorded in DESIGN.md at finish.
- Case-study text is drafted from READMEs until Ahmad replaces it; two typos in the Story data await Ahmad's correction.
- FIRST VIEWPORT, awaiting Ahmad's confirmation: at 1440×900 the Work heading and rule show, but the first forme's chase sits just below the fold, because it is centred in its sticky pin (100dvh). Either confirm this as a deviation, or change the first forme's pin to align its chase to the top.
