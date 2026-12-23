# Common Pitfalls — Fast Scan

If a critique lands and you can't pinpoint why, scan this. The answer is usually one of these.

Full chapter: `doctrine/18-common-pitfalls.md`.

---

## Visual tells

| Tell | Fix |
|---|---|
| Default Inter/Roboto/Arial with no character | Pick a distinctive face, or commit to a default for a stated reason |
| Purple-pink gradient hero | Solid color + stronger type |
| Card with 4px left-border accent stripe, colored-stripe KPI boxes, or tinted blue panels | Near-neutral surfaces; put hue on 1px hairlines, outlines, icons, data marks, and the primary button |
| Glossy 3D AI orbs/neon ribbons or dark-baked cutouts on light pages | Grounded art style matching the brief; clean alpha cutouts; day/night pairs |
| Walls of text with no charts, infographics, diagrams, or framing art | Lead each screen with a graphic built from its own data; trim prose until it breathes |
| Trimmed until a required fact, a readable size, or a visible border is gone | Check against the brief's fact list; reading text 14px or more; field edges and data marks 3:1 |
| "Preview states" strip in the delivered page | Reach states through real use or a URL hash |
| A badge on every row, KPI tiles nobody can act on, borders inside borders | Badge only exceptions; keep figures that change a decision; separate with space |
| Sparkle icon for anything AI, or an icon tile above every heading | Pick the icon for what the feature does; cut icons that help nobody find anything |
| Raster-generated chart or UI text | Build charts, diagrams, and UI in real code; use image models for scenes and art only |
| Emoji as icons (🚀 💡 ✨) | Real icon set; reserve emoji for casual contexts |
| Hand-drawn SVG of "team collaboration" | Real illustration or admitted placeholder |
| Three stats in a row with no source | Cite sources or cut |
| Everything centered | Left-align by default; center only for hero/dialog/decoration |
| 17px, 23px, 41px values | Every value from a scale |
| Fake screenshots with mock data labeled "12,486 users" | Real data or admit it's a placeholder |
| Pure black on pure white | Off-black on off-white |
| Same density everywhere with no rhythm | Variety should *mean* something |
| 2nd-gen "anti-slop" default (cream + terracotta serif, near-black + acid accent, broadsheet hairlines) | Ground palette and grid in the actual brief, not a new default cluster |
| Template chrome (ALL-CAPS eyebrow on every heading, single accented headline word, `A · B · C`, `→` on every CTA, non-sequential `01/02/03`) | Keep structural markers only where they carry real information |

## Copy tells

| Tell | Fix |
|---|---|
| Lorem ipsum | Real copy, plausible placeholder |
| "Headline goes here" / "Title here" | Specific headlines, even if rewritten later |
| "Welcome to [Product]" / "Let's get started" | Specific welcome that says what the product does |
| "Empowering teams to do their best work" on settings | Functional copy in functional contexts |
| "Click here" / "Learn more" | Verbs that describe destination |
| "Coming soon" | Actual date or omit |
| Em-dashes everywhere | Comma/colon/semicolon or restructure |
| Throat-clearing: "Please," "kindly," "very," "just" | Cut it |
| Title Case For Buttons | Sentence case for UI; Title Case only for proper headlines |
| Smug virtue words ("honest," "quiet," "thoughtful") or invented specifics ("Batch No. 047") | State an observable fact from the brief, or write a plainer line |
| LLM default cast (Maya, Priya, Marcus, Elara, Acme, Northwind) or stale year | Use grounded non-cliché names, `.example` contacts, and the current year |
| Sublabel under every heading and helper text under every field | Delete it unless the user would fail or hesitate without it |
| Same concept, three names | One term on every surface |
| Timid qualifiers ("we checked," "measured"), internal state/model leakage, or duplicate claims | Plain, confident facts stated once; define jargon inline; never leak internal mechanics |

## Layout tells

| Tell | Fix |
|---|---|
| Margins instead of gaps for siblings | `gap` on flex/grid |
| Elements that share no edge or center | Snap to a grid line |
| Random vertical rhythm | Spacing from a scale, consistent across sections |
| Three columns just because the canvas is wide | Hierarchy first; columns only when content earns them |
| Everything full-bleed | Variation: contained + full-bleed used intentionally |

## Motion tells

| Tell | Fix |
|---|---|
| Motion for decoration | Cut it; motion must explain a state change |
| Sluggish `ease-in` on UI exits or non-interruptible `@keyframes` toggles | Use `ease-out` transitions (`@starting-style`) or springs; never animate 100+/day keyboard actions |
| Too-slow durations, `transition: all`, or `scale(0)` starts | Keep UI under 300ms, list explicit properties, start scales at `0.9-0.95` |
| `prefers-reduced-motion` not respected | Wrap in `@media (prefers-reduced-motion: reduce) { * { animation: none; transition: none; } }` |
| Spinning logos, parallax-everywhere | Restraint; one motion language |

## Charts and data

| Tell | Fix |
|---|---|
| 3D pie charts | Bar or single-number callout |
| Chart title is the metric ("Revenue") not the takeaway ("Revenue 3x since launch") | Rewrite title to state the takeaway |
| Axis starts arbitrarily to exaggerate | Zero-baseline for bars; honest scales |
| Five+ series, no legend | Pick 2-3 series; legend or direct label |
| `Pending` / unmeasured data drawn as `0`, or stale "Example" badge on live data | Use gaps, open marks, or hatches for unmeasured periods; label examples only on inactive features |
| Lone reading vanishes between gaps, or a smoothed line through unmeasured values | Mark isolated points; join readings with straight segments |
| Primary navigation buried under "More", stray tab scrollbars, or inconsistent buttons | Expose clear top-level areas, wrap nav cleanly, and use one consistent clickable-button grammar |
| Whole-page flash on tab switch, looping fake "working" animations, or auto-opening modals | Cross-fade views (~120ms), animate working signs only during real work, and let users open modals |

## States

| Tell | Fix |
|---|---|
| Only happy-path designed | Add empty / loading / error |
| Empty state = "No data" | Empty state = "What you can do next" |
| Loading = spinner only | One skeleton that matches the final layout |
| Chained skeletons or a flash of the empty state | Hold one skeleton until the result is known |
| Selected label turns bold and shifts its neighbors | Keep the weight; use color plus an underline, fill, or marker |
| Row opens on click but looks inert | Whole-row target with a cue visible at rest |
| Error = "Something went wrong" | Specific error with next action |
| No focus ring | Visible focus ring on every interactive element |

---

## Quick gut check

If the work looks like it could be from any AI demo:
- Restraint missing → cut elements
- One distinctive choice missing → pick a face, a color, a layout idiom that commits
- Specifics missing → real content, real numbers, real names
