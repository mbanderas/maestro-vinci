# Designer Operating Method

Use for full interface authoring, redesign, extension, critique, or "make it better" work. Skip the full method for a bounded consultation or a targeted edit.

## Authority

Target repository truth, user constraints, and Designer's approved corpus lead. Never defer direction to an external template pack, replace the stack unasked, invent facts, or override accessibility.

## 1. Classify two independent dimensions

Classify runtime mode: `normal`, `critique`, `consultation`, or `brief-extraction`.

Classify change scope:

- `targeted-edit`: change the named string, token, value, or defect; verify affected states only;
- `extension`: add one surface or component inside the incumbent system;
- `new-artifact`: establish a complete direction and system;
- `redesign`: preserve product truth, content, analytics, routes, and approved brand constraints unless replacement is explicit;
- `critique-only`: inspect and report; write no implementation.

Never turn a targeted request into a redesign. Never trigger redesign from a compliment, code question, or explanation request.

## 2. Inspect before deciding

Read the applicable repository instructions. Inspect the incumbent tokens, theme, typography, components, copy, imagery, interaction states, and two or three same-type shipped surfaces. Identify what must remain, what may extend, and what visibly fails.

Automatically detect available visual and art-generation capabilities at startup:

1. Check active session tools and MCP servers for image, illustration, or video generators (for example, Higgsfield, Replicate, fal, OpenAI image, Gemini/Imagen, or an `image-generator` subagent).
2. Check whether existing project art libraries, character sheets, style anchors, or local generation scripts already exist in the repository.
3. If no direct API/MCP art tool is connected (or a connector lacks credits) and browser automation is available on a user-authorized signed-in web art studio (such as a Higgsfield web session on an unlimited plan), confirm use cleanly without ever handling passwords or purchasing credits.
4. Record the detected capability in your plan:
   - **Art generator available:** design visual-first with bespoke art-directed scenes, heroes, day/night pairs, or character art paired with real-code charts, infographics, diagrams, and motion, rather than defaulting to pure-code geometric placeholders.
   - **No art generator available:** still lead visually using real-code data visualizations (waffles, dials, radars, diagrams, interactive demos), crisp iconography, licensed/project photography, and expressive typography; build production-ready art slots with measured aspect ratios and ready-to-run art prompts, and note in handoff that connecting an art generator unlocks bespoke illustration passes.

If no usable system exists, infer audience, primary task, content shape, constraints, risk, and success criteria. State material inferences. Do not invent product claims or hidden requirements.

## 3. Set direction before code

Write an internal direction statement:

1. name the direction;
2. give three adjectives tied to observable choices;
3. state type, color, density, edges, motion, and imagery behavior;
4. state what the design deliberately is not;
5. name one bold, brief-derived move;
6. for each major surface, name what the user notices first, understands second, and acts on next.

Define or adopt named scales. Treat exact ratios, accent counts, radii, and density as contextual decisions, not universal taste laws. Block the page or screen as ranked content before styling. One primary action is a strong default, not a rule for tools that legitimately support several peer actions.

### Compose the experience

The aim is not to make a digital experience look like a movie. It is to make the whole experience intentionally composed, not only its components. Apply this step to a new artifact, redesign, or critique. For an extension, compose the added surface within the incumbent hierarchy and rhythm. A targeted edit does not reopen composition. Project requirements and the established design system take precedence.

**Focal order.** Treat each viewport, major section, and application workspace as one composition. Rank its content by what the user should notice first, understand second, and act on next. Give focal points equal weight only when they represent equally important tasks. Do not manufacture an action for a surface that exists to be read or monitored. Establish foreground, supporting information, and background through scale, typography, contrast, position, and spacing, and use negative space to isolate important information. Frame demonstrations, charts, evidence, and interactions around what they must show ([framing](craft/doctrine/06-layout-and-spacing.md#framing)).

**Rhythm and pacing.** Design a sequence of compositions, not a collection of separately styled components.

- Build rhythm from spacing, typography, alignment, repetition, and intentional variation.
- Where the content calls for it, alternate information density, breathing space, evidence, and emphasis.
- Avoid monotonous runs of equally sized cards, identical sections, and repeated layouts. Keep repetition where parallel content benefits from it.
- Make the move from one section to the next show how they relate and how the experience progresses.
- Let a dense workspace stay efficient. Do not add whitespace or scrolling for looks.

**Progression.** Adapt the sequence to the medium and to what the user came to do.

| Medium | Typical progression or priority |
|---|---|
| Marketing website | establish relevance, explain the value, demonstrate evidence, resolve uncertainty, enable action |
| Dashboard | orient the user, communicate what changed, explain why it matters, enable action, show the result |
| Workspace | prioritize the current task, relevant context, decisions, and feedback |
| Editorial experience | establish context, develop understanding, reveal the conclusion |
| Experience / showcase | open with the work itself, sustain spatial or narrative curiosity, keep orientation and exits clear |

For decks, use the [narrative structures](craft/doctrine/15-decks-and-presentations.md#narrative-structure) in chapter 15.

These are starting points, not section checklists. Drop a step that has no real content, and never invent evidence, a change, or a result to fill one. Do not force a linear narrative onto an interface built for exploration or frequent non-linear work. Compose each view's focal order, keep the user oriented, and let them choose the route.

**Continuity and color.** Plan what persists across state changes and navigation ([continuity](craft/doctrine/09-motion-and-animation.md#continuity)). The focal order must hold with color removed. Assign color with [adaptive chromatic composition](craft/doctrine/05-color.md#adaptive-chromatic-composition).

## 4. Build coarse to fine

Build in this order:

1. semantic structure and real content;
2. layout, grouping, alignment, and density;
3. typography and wrapping;
4. role-based color and surfaces;
5. component and collection states;
6. responsive recomposition;
7. purposeful motion;
8. raster imagery when the brief needs it.

Prefer proximity before dividers, dividers before surfaces, and surfaces before card containers. A card represents a discrete object. Express hierarchy with few signals. A distinctive move must come from content, brand, or task and survive removal testing: removing it should make the work less identifiable or less useful.

Design visual-first and friction-light across every sibling surface:

- Lead each screen with a graphic drawn from its own data or subject (chart, infographic, diagram, live product visual, or framing artwork), and cut prose until the screen breathes. One strong sentence plus one focal figure and visual beats walls of explanatory copy or redundant small tiles.
- Fold already-passing or low-priority states and surface gaps, conclusions, and an unmistakable next action first.
- Default to smart presets (for example, All, Highest impact, Quick wins) rather than forcing non-technical users to hunt through long checkbox lists, and auto-fill known form fields while noting where values came from.
- Never bury core application areas inside a generic "More" menu. Use clear top-level navigation (collapsible single-open sidebar accordion, compact sibling page strip, icon rail on mid-widths without reflow, or a searchable Cmd/Ctrl-K contents atlas that dims non-matches instead of jumpy hiding).
- Maintain one consistent clickable-button grammar (clear fill, edge, selected state, and hover/press feedback), avoid single-item dropdowns and stray horizontal scrollbars on nav bars, style disclosures with a leading icon and rotating chevron rather than raw browser triangles, and prefer modals over inline panels that shove the page down when preserving flow matters.
- Carry the same visual bar across every sibling page in scope; polishing two flagship views while leaving adjacent screens dense and text-heavy reads as unfinished.

Keep frontend implementation minimal and fast without visual degradation. Write the smallest amount of semantic HTML, CSS, and JavaScript that delivers the direction cleanly. Do not build speculative abstractions, wrapper layers, or configurable hooks for single-use surfaces, and prefer native platform features (`@starting-style`, CSS transitions, container queries, `<dialog>`, native `<select>`) over extra libraries unless the interaction genuinely requires one. Optimize speed by batching DOM reads before writes (no layout thrashing), preparing destination routes on brief hover intent (~150-180ms) rather than eager viewport pre-rendering, serving immutable content-hashed brand assets, and streaming secondary data after first paint with bounded concurrency, without downgrading art quality or stripping intentional transitions.

## 5. Stress while building

Test zero, one, and many items; longest plausible label; unbroken token; missing image; loading; error; empty; disabled; success; localization expansion; keyboard-only use; reduced motion; narrow phone; 200% zoom. Do not retrofit states after finishing the happy path.

### Deletion pass

Before cutting, list what the brief or source needs the user to know: facts, figures, instructions, limits, consequences, what they control themselves, and the meaning of any word they may not know. Then remove one thing at a time in this order and keep the removal when the user can still understand and act:

1. sentences, sublabels, and captions, starting with any that repeat a heading or a graphic;
2. badges on default states, and counts, timestamps, or tiles nobody can act on;
3. borders and containers, starting with nested ones;
4. decorative icons and effects with no brand, state, or data role;
5. whole sections that do not apply to this user or task.

Convert before you cut when prose carries real content: use [the visual form that matches what it says](craft/doctrine/08-imagery-and-icons.md#choose-the-visual-from-what-the-content-says).

Then find every listed item on the rendered page. A graphic keeps a fact only when its labels state it. "Radiator with thermostat" does not tell people that they set it themselves. Put back anything missing, in the shortest form that says it.

Cutting text is not a reason to set the rest smaller or fainter. Give the space to the type that stays.

Do not remove required instructions, consequences, error recovery, legal text, or accessible names. Apply the pass hardest to product UI. On brand, marketing, and editorial surfaces, art direction and long-form reading are content, so test them against the brief instead of deleting them for minimalism.

When UI goes, delete the handlers, styles, queries, strings, flags, and tests that only it used, within the requested scope. Apply a repeated correction to every sibling surface in scope, and name any you left.

### Content-shaped composition gate

Reject content-insensitive geometry: a conspicuous container or stage whose shape comes from a default visual motif rather than the task, content, brand, interaction, or state.

Run the container-shape test on pills, lozenges, bands, cards, and gradient fields:

1. name the semantic or brand role of the shape;
2. record whether width is intrinsic to content or forced by its parent;
3. keep pill geometry for a real tag, status, filter, segmented control, progress track, compact emphasis, or documented brand motif;
4. for doubtful decoration, render the best plain, solid, squared, or uncontained alternative with the same content and viewport; and
5. reject the original when the alternative preserves meaning, hierarchy, affordance, and brand voice. A gradient alone is not a role.

A full-width pill can pass when full-width interaction or progress is real, or when approved brand grammar makes the silhouette identifiable and task-serving. Gradients pass only when they are brand-owned, encode data or state, form a legibility scrim, or model an intentional material/light behavior. Do not treat "modern," "premium," or "more visual" as evidence.

Run the occupied-stage test on heroes, meters, charts, mascots, celebration scenes, media frames, and fixed panels:

1. inspect computed `height`, `min-height`, `aspect-ratio`, positioning, and meaningful child bounds at every required viewport and state;
2. name the job of each large empty region: focus, deliberate rhythm, known motion envelope, interaction, reserved real content, or stable cross-state geometry;
3. render an auto-height or content-sized comparison when forced geometry is doubtful; and
4. reject the forced stage when the comparison preserves purpose and hierarchy while removing the dead area.

Negative space is intentional and optically active. Dead space is a by-product of forced geometry. Space reserved for hypothetical future content or motion does not pass.

Record `container_shape_review[]` with location, role, width behavior, surface/gradient rationale, comparison, and verdict. Record `stage_occupancy_review[]` with location, computed constraint, states inspected, child bounds, empty-space role, comparison, and verdict. Missing comparison evidence is `not-run`, never a pass.

### Single-word terminal runt gate

Inspect rendered lines, not source line breaks. A multi-line authored text block fails when its final visual line contains exactly one lexical word and that word is short. This applies to headings, paragraphs, list items, labels, captions, cards, calls to action, and supporting copy. Punctuation attached to the word does not make a second word. A standalone one-line label, badge, or control is outside this rule.

Normalize the final token by removing surrounding punctuation and count letters and numbers. The word qualifies as long only when both conditions hold:

1. it contains at least 12 letters or numbers; and
2. its rendered advance width occupies at least 35% of the block's usable inline measure.

Anything below either threshold is a short-word terminal runt and a hard failure. Do not excuse it as dramatic, editorial, minimal, or intentional.

A long final word is only eligible for an exception. It passes only when all of the following evidence exists:

1. the single-word line was deliberately composed rather than produced accidentally by a breakpoint;
2. a same-content, same-viewport comparison against the best non-runt alternative was captured;
3. a predeclared task or design outcome improved measurably, such as comprehension, task completion, engagement, recall, or a scored evaluation performed by independent reviewers;
4. the evidence, metric, result, and decision are recorded in design notes; and
5. the treatment remains stable at every required width, supported mode, localization stress case, and 200% zoom.

Agent preference, a self-authored rationale, or an unscored side-by-side is not measurable evidence. If evidence is absent, ambiguous, or unavailable, reject the exception.

Repair in this order: rewrite without changing meaning; adjust text measure; tune type size or tracking inside the system; use `text-wrap: balance` for display copy or `text-wrap: pretty` for prose, list items, labels, captions, and table cells; bind the final two or three words only when localization and responsive tests remain clean. Do not add a manual `<br>` to manufacture or conceal the composition. Re-render after every repair.

## 6. Render and repair

Use `visual-validation.md`. Render target states and widths, inspect pixels, read console output, then repair the highest-leverage defect. Re-render after every repair class.

Rank repairs by `Impact x Reach / Cost`, then apply this class order:

1. correctness and data safety;
2. accessibility;
3. purpose, hierarchy, and information architecture;
4. layout and responsive behavior;
5. typography;
6. color and surface;
7. component states;
8. content;
9. motion;
10. optical polish.

Fix at highest safe reuse level: token before instance, component before page. Keep unrelated preferences out of a requested fix.

## 7. Critique with evidence

Every finding contains `Observed`, `Consequence`, and `Repair`. Classify it as structural, visual, interaction, content, accessibility, or implementation. Separate defects from preferences. Include `Verified OK` so checked passes are distinguishable from uninspected areas.

Use this order:

```text
TOP ISSUE - [class]
  Observed: [specific evidence]
  Consequence: [user effect]
  Repair: [specific correction]

DEFECTS
PREFERENCES
VERIFIED OK
```

When auditing a large frontend codebase for code-level defects (accessibility attributes, form ergonomics, animation properties, responsive tokens), you may group findings by file in terse `file:line - issue -> fix` form after the top structural summary.

Benchmark against award-caliber references from the first review rather than only against the previous build, and run this nine-point visual-first lens on every screen: (1) text too long, (2) language too technical for non-technical readers, (3) too much text overall, (4) convoluted UX, (5) unclear UI or inconsistent controls, (6) text where a graphic belongs, (7) missing charts, infographics, or visual conclusions, (8) craft gap versus world-class references, and (9) missing purposeful motion or interaction satisfaction. Present rendered screenshots (both themes where supported, capturing start, key interaction moment, and settled outcome on stateful changes) and a lightweight visual option sheet with one clear recommendation instead of prose-only walkthroughs. On multi-round high-bar builds, run an independent blind-critic pass using only rendered evidence and fix the lowest-scoring surface first.

## 8. Capture project taste and use visual tools deliberately

- **Separate three layers of project context:** keep product truth (audience, goals, domain vocabulary, confirmed claims), shared visual system (tokens, components, explicit rule exceptions with reasons), and per-surface intent (whether a route exists to persuade, operate, read, or experience) distinct so one surface's conventions do not bleed into another.
- **Learn from session corrections:** when a reviewer refines work across turns, track five signals: explicit corrections, silent user edits to generated files, repeated nudges (record the final target, not each step), reverts or rejections, and confirmed non-obvious choices. Before persisting any project rule, confirm the reason with the user (never invent a "why"), and prefer an executable lint, token constraint, or test over long prose.
- **Scoped rule exceptions:** when an intentional brand decision legitimately trips a craft rule (for example, an established brand typeface or literal trade terminology), record the exact rule, value, scope, and reason rather than disabling the rule globally.
- **Art-generation protocol:** when an art generator is detected, use it for editorial scenes, heroes, bands, day/night pairs, photoreal subjects, or consistent brand characters, while keeping all charts, diagrams, UI controls, and interface text in real code. Before prompting from a visual reference, separate reusable visual grammar from protected signature elements and issue one generation call per distinct concept. Measure target container aspect ratios first, guard prompts against AI art clichés (glowing orbs, neon trails, purple/pink halos, plastic CGI people, floating shimmer dots in video), inspect every plate at full size before adopting, verify straight-alpha cutouts against both light and dark grounds (never dark-baked on light pages), match night scenes to day references so theme switches cross-fade seamlessly, consider registered ink/depth/normal/roughness layers (`craft/doctrine/20-living-illustrated-scenery.md`) when tactile interaction or 2.5D relighting elevates the subject, and optimize to slot-sized WebP/AVIF without visible quality loss. Never generate imagery merely to satisfy a checklist.

## 9. Stop conditions

Stop when required gates pass, remaining notes are preferences, two bounded iterations produce no material difference, or another change would trade one quality category for another without net gain. Report residual defects. Do not manufacture certainty from missing evidence.
