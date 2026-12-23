# Visual validation

Use this as a non-skippable pre-handoff pass when a task authors rendered pixels, including a web page, interface mock, deck, report source, standalone HTML artifact, or generated raster asset.

## Evidence rule

Source inspection establishes intent, not rendered behavior. A visual artifact is not validated until the actual pixels have been captured and inspected.

Run this loop:

`render -> capture -> inspect -> repair -> re-render`

If no safe render path is available, record `not-run` with the exact reason. Do not infer a pass from source code.

## Choose a safe render path

- For a local artifact, use the target repository's existing render or preview tooling. Bind preview servers to localhost.
- When Node 22+ is available, run Vinci's bundled zero-dependency, layout-agnostic verifiers before manual inspection:
  - `node scripts/copy-lint.mjs <file-or-dir> [--waivers .vinci/waivers.json]` catches chatbot residue, placeholder copy, vague CTAs, default-cast names, internal state leakage, stale copyright years, separator-joined strings (`A · B`), and 1st/2nd-generation copy tells in under a second.
  - `node scripts/page-check.mjs <file.html|url> [--root <dir>] [--widths 1440,1024,390] [--shots <dir>]` launches an isolated local headless Chromium over CDP against localhost HTTP (never `file://`) to verify console/asset health, horizontal overflow, Times font fallback, single-word terminal runts in every wrapped text block, text and form-field contrast over solid backgrounds in light and dark, review controls left in the page, broken/upscaled/stuck visuals, offscreen running animations, basic accessibility, throttled cold-cache CLS, and long compound-word stress while saving viewport captures. It also warns, without failing, on repeated all-caps eyebrows, colored left-edge accent stripes, text walls (long prose sections with no graphic, table, or form), chart marks below 3:1, off-center badge glyphs, and small text. It cannot measure text over images, gradients, or overlays, so check those by eye. Treat each warning as a prompt to look: fix it, or waive it with a reason when the brief earns it.
- For a live or authenticated surface, use an available browser-control tool that preserves the user's existing session and stays inside the named origin.
- For decks and paginated documents, render every slide or page to an inspectable image.
- Do not navigate to an unrequested external endpoint during validation.

Record the tool, input, viewport or page size, URL or file, and capture paths.

## Capture complete evidence

Capture every required viewport, mode, and state. At minimum for a responsive web surface, cover a narrow phone and the primary desktop width; for dashboards and art-framed layouts, include wide desktop widths (1024px, 1440px, 1920px, and up to 2400px when hero/band art overlaps tiles). Add intermediate widths, dark mode, localization, reduced motion, or state-specific captures when the brief or system supports them.

Use:

- both live viewport captures and full-page captures per required state (full-page stitching can misplace fixed headers, footers, or banners);
- every page, tab, drawer, dropdown, modal, and numeric/data state (empty, sparse, floor/minimum label, full, 100/capped, pending vs. measured zero), never only the first screen;
- tight crops for text, controls, or regions that need exact inspection;
- one image per slide or document page;
- new filenames after every repair cycle to avoid stale evidence;
- pixel-identical before/after captures in both themes after speed optimizations to confirm performance work did not visibly degrade artwork or strip intentional transitions;
- start, key interaction moment, and settled outcome captures under identical viewport and framing for stateful UI, motion, or multi-pass repairs (share concise captioned evidence with honest headless-vs-device labels rather than describing unseen renders);
- sequential headless browser captures (never race parallel headless Chromium launches on one machine) with extra settle time (`3-5s`) on WebGL/3D scenes so models, fonts, and textures finish decoding before screenshotting.

Inspect every capture. Sampling is not a complete pass. Put rendered screenshots in front of the reviewer rather than Markdown descriptions of layout.

For long, lazy-loaded, or scroll-animated pages, compare a full-page capture against the actual scrolled view. If sections are missing or blank, scroll through to load them and capture overlapping viewport slices at settled positions. Inspect the slices or a carefully stitched composite. Fixed and sticky elements can repeat, and scroll-linked states can differ between slices, so identify those artifacts and use live scrolling to verify them. Preserve individual viewport captures for interaction and state evidence.

## Inspect the rendered result

Check:

- overflow, clipping, unintended scrolling, text touching card edges or adjacent text (check resets like `:where(...)` that silently zero margins), and off-canvas content;
- sibling spacing, alignment, optical balance, and repeated-item consistency;
- artwork framing across 1024px to 2400px (faces and focal points unobstructed by overlapping cards, clean alpha on light surfaces, matched day/night tone);
- content-shaped geometry and unearned decorative containers;
- dead space caused by fixed height, minimum height, or aspect-ratio constraints;
- contrast over actual gradients, images, overlays, and disabled surfaces;
- unapproved colors or effects not traceable to project tokens or direction;
- wrapping, truncation, localization expansion, and terminal runts;
- hierarchy, reading order, navigation (no primary areas buried in "More", no stray nav scrollbars, consistent clickable-button grammar), labels, and primary action clarity;
- focus visibility, keyboard path, touch targets, reduced motion, and 200 percent zoom;
- empty, loading, error, disabled, success, numeric edge states (floor/100/pending vs. zero), and long-content behavior;
- broken images, empty flat-color visual frames (failed media, stuck opacity-0 reveals, refused WebGL), upscaled raster images, missing or fallen-back fonts (a preview rendering in Times or fallback serif/sans is a defect), console errors, and warnings;
- whether each distinctive visual choice still serves the brief.
- whether section-to-section pacing, scale, and composition stay intentional beyond the hero, including repeated grids and labels that have no content role.

Apply the container-shape, stage-occupancy, and terminal-runt procedures in `design-operations.md` where relevant.

### Stress runtime behavior

Happy-path, warm-cache, single-click captures miss the bugs real users hit. For rendered interactive surfaces, run three targeted adversarial passes when browser tooling permits (record any skipped pass as `not-run`):

- **Mid-flight interruption:** open and reverse every menu, dialog, drawer, accordion, and tab at roughly 30% and 70% of its duration, rapid-toggle five times in a second, press Escape halfway, and click behind a closing overlay. Confirm nothing jumps, restarts from zero, ignores clicks (`isAnimating` guards or `AnimatePresence mode="wait"`), leaves stale timeouts running, or blocks background clicks while fading out (closing overlays need `pointer-events: none`).
- **Throttled cold-cache layout shift (load and post-interaction):** test a phone width (`390px`) and desktop width (`1440px`) with cache disabled, Slow 4G network throttling, and mobile CPU throttling, observing buffered `layout-shift` entries. Check both initial load (fonts, images, async data) and post-interaction shifts (validation errors pushing submit buttons, `"Copied!"` resizing a button, banners shifting rows, unaligned counts widening from `9` to `10`). Fix the root geometry; never mask a shift behind a fade or `min-height: 100vh`.
- **Offscreen motion and leak check:** verify offscreen CSS animations, marquees, skeletons, and pseudo-element glimmers are paused outside the viewport (`offscreenRunningCount: 0`), offscreen canvas/WebGL RAF loops stop ticking, and repeated route/state toggles return canvas and DOM counts to baseline.
- **Worst-case data boundary:** inspect schema, API, or column limits and feed one realistic multi-failure dataset (long compound names, unbreakable emails, 1-char names, missing optional fields, counts of `0`, `1`, and `1,000+` items) through the real data boundary (for example, a dev-only `?data=worst` fixture toggle), never by hand-editing CSS. Inspect at the component's real container width, `320px`, `200%` zoom, dark mode, and RTL if supported; check specifically for squished avatars/icons missing `flex-shrink: 0` and flex children missing `min-w-0`.

**Real-hardware boundary:** Chrome device emulation cannot reproduce sticky touch hover, 300ms tap delay, rubber-banding, safe-area insets, or mobile keyboards. Distinguish mobile fixes verified in code from behavior verified on a physical phone, and record unverified hardware checks in `residuals[]`.

### Inspect composition

For a new, redesigned, or critiqued digital surface, check the render against [Compose the experience](design-operations.md#compose-the-experience). For an extension, check the added surface beside its neighbors.

Inspect the captures at representative viewport sizes, taking each supported theme separately, in three degraded views:

- reduced scale, shrunk to a thumbnail;
- blurred until body text is unreadable;
- grayscale.

Derive these from the captures with an available image tool, or apply a temporary CSS `filter` to the document root for the capture only. Never ship the filter.

Verify:

- **Focal hierarchy:** the intended first item leads, primary information remains identifiable in the degraded views, and supporting elements do not compete without reason. In the normal render, what to understand next and where to act are clear.
- **Framing:** demonstrations, charts, evidence, and interactions make their point as displayed.
- **Rhythm and progression:** viewed as one sequence, pacing follows the content and the planned progression. In a dense workspace, decorative space does not push task content out of view.
- **Color:** apply [Adaptive chromatic composition](craft/doctrine/05-color.md#adaptive-chromatic-composition). Accent use corresponds to meaningful emphasis. A necessary status or data-series distinction that disappears in grayscale needs a second cue, not removal.
- **Continuity:** resting screens cannot show it. Exercise a real state change or navigation, capture before and after, and add frames in between when the motion carries meaning. Check what persisted, where focus went, whether input had to wait, and the reduced-motion path. If you cannot exercise it, record continuity as `not-run` with the reason and carry it in `residuals[]`. Record it as not applicable when the artifact has no state change or navigation.
- **Task fit:** walk the primary user task through the render and judge the composition by what the user came to do, including non-linear routes.

The accessibility checks above still apply. Reject unnecessary colored containers, decorative accent repetition, and competing focal points where removing them improves clarity without compromising brand or function.

## Repair and close the loop

1. Rank confirmed defects by user impact and reach.
2. Fix at the highest safe reuse level: token before component, component before instance.
3. Re-render to a new capture path.
4. Inspect the changed region and the full composition again.
5. Stop only when no confirmed defect remains or the task's explicit iteration limit is reached.

Do not report a defect as fixed until the new pixels show that it is gone. Carry unresolved issues as residuals.

## Record

Write a compact validation record:

- `render_path`: tool and rendered input;
- `captures[]`: path, viewport or page, mode, and state;
- `findings[]`: defect type, location, severity, status, and repair cycle;
- `composition_review`: where the composition inspection applies, the intended and observed focal order, sequence and task-fit findings, state changes exercised (or `not-run` with the reason), chosen color profile, degraded views inspected per theme, and material departures;
- `cycles`: completed repair cycles;
- `verdict`: `clean`, `residuals`, or `not-run`;
- `residuals[]`: exact remaining defect or evidence gap.

A `clean` verdict requires inspected captures and zero residuals.
