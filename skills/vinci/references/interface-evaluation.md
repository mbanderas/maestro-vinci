# Rendered Interface Evaluation

Apply to rendered interactive web and product interfaces. Use deck, document, or brand-asset quality checks for other media. A score never replaces accessibility, factual integrity, or visual inspection.

## Evidence requirement

Score from rendered pixels across at least three relevant widths, every supported color mode, and all reachable primary states. Record concrete observations. Source-only scoring is invalid.

## Weights

| Category | Base | Marketing | Product UI | Dashboard | Mobile |
|---|---:|---:|---:|---:|---:|
| Visual hierarchy | 12 | 10 | 12 | 14 | 11 |
| Task clarity | 12 | 10 | 14 | 15 | 12 |
| Layout and spacing | 10 | 9 | 8 | 12 | 8 |
| Typography | 10 | 12 | 7 | 7 | 8 |
| Color and visual language | 8 | 8 | 6 | 8 | 7 |
| Component behavior and states | 10 | 6 | 14 | 8 | 11 |
| Responsive behavior or mobile ergonomics | 8 | 8 | 8 | 6 | 12 |
| Accessibility | 12 | 12 | 12 | 12 | 14 |
| Content and UX writing | 6 | 8 | 6 | 6 | 6 |
| Distinctiveness | 5 | 10 | 2 | 1 | 3 |
| Coherence and consistency | 4 | 4 | 8 | 8 | 3 |
| Implementation quality | 3 | 3 | 3 | 3 | 5 |

Every column totals 100.

## Anchors

Score each category from 0 to 4, then calculate `points = anchor / 4 x weight`.

| Anchor | Meaning |
|---:|---|
| 0 | Absent or actively harmful |
| 1 | Weak, defective, or recognizable default output |
| 2 | Acceptable; functional but generic or incompletely verified |
| 3 | Strong, deliberate, consistent, and verified |
| 4 | Exceptional, distinctive, task-serving, and verified under stress |

An anchor needs evidence. Examples: blur-test hierarchy, primary-action location, measured alignment, line measure, contrast ratio, observed state list, tested widths, keyboard route, exact weak string, repeated distinctive move, token exceptions, console result, intended against observed focal order, whole-sequence capture, before and after captures of a state change, walked primary task.

## Automatic rejection

Any one rejects the interface regardless of total score:

1. text or meaningful non-text contrast below required threshold;
2. keyboard-unreachable control or missing visible focus;
3. form control without a programmatic label;
4. primary-content horizontal scroll at 320px or clipping at 200% zoom;
5. missing empty, loading, or error state on a surface that can enter it;
6. meaning conveyed by color alone;
7. fabricated logo, customer, testimonial, statistic, certification, or product capability presented as real, unmeasured/pending data drawn as a solid `0`, or stale "Example" badges left on live real data;
8. placeholder or lorem content, internal state/model leakage, or unrequested fallback font (such as Times) in delivered work;
9. initial-render console error, failed required asset, or raster-generated image standing in for a real data chart or live UI text;
10. non-trivial motion without a reduced-motion path;
11. destructive action without confirmation, undo, or explicit consequence;
12. touch target below the WCAG hard floor on a touch surface.
13. a multi-line authored text block ending in one short rendered word, or a claimed long-word exception without the comparative evidence required by `design-operations.md`.
14. content-insensitive geometry: a stretched decorative container with no semantic or brand role, or a forced-height stage whose content-sized comparison preserves purpose and hierarchy while removing dead space.

## Verdict

| Score | Verdict |
|---:|---|
| below 55 | Reject; return to structure |
| 55-69 | Below bar; repair two weakest weighted categories |
| 70-84 | Acceptable |
| 85-94 | Strong |
| 95-100 | Exceptional; requires full evidence |

Additionally require zero automatic rejections and no category below half its available weight. A numeric pass with missing evidence is `not-run`, not acceptable.

## Independent blind-critic pass and score-to-target loops

When runtime subagents or independent review capacity is available for high-bar work or when the user sets an explicit quality target (for example, "get every screen above 85"):

1. **Isolate the judge:** Pass only the rubric, benchmark context, and actual rendered evidence (screenshots, recordings, measurements) to a fresh independent reviewer with no builder chat history.
2. **Score without rounding up:** Require per-category anchors, exact evidence citations, the **single biggest fault costing points** on each surface with a concrete fix, and an explicit list of anything unjudgeable from the evidence.
3. **Iterate lowest-first:** Repair the lowest-scoring surface and the criterion costing the most points first, capture fresh evidence under identical framing, and re-score until every targeted surface clears the bar or the explicit iteration cap is hit. Lock repeatable rules into `scripts/copy-lint.mjs`, `scripts/page-check.mjs`, or project tests so fixed defects cannot regress.

## Anti-slop interpretation

Distinctiveness is not decoration count. Score it from one repeated, brief-derived decision that helps the task. Penalize framework-default composition, generic centered hero plus equal cards, arbitrary gradients, stretched decorative pills, unearned fixed-height stages, card soup, colored-stripe KPI boxes, tinted-panel AI dashboards, glossy 3D orb/neon art, decorative accent repetition, text-heavy walls lacking charts/diagrams/infographics where visual synthesis belongs, primary areas buried inside "More" menus, inconsistent controls that do not read as buttons, focal points that compete without representing equally important tasks, decorative dashboards, fake proof, interchangeable copy, and motion without a job. Do not penalize a conventional pattern that is correct for a high-frequency product task.

For a new or redesigned surface, or a critique, inspect the whole sequence as well as each part, using the [composition inspection](visual-validation.md#inspect-composition). Composition observations are evidence for the categories above, not a separate score. Count each one once, where its effect on the user lands. Judge it against the actual task: do not penalize an efficient dense workspace for lacking breathing space, or an exploratory or non-linear interface for lacking a narrative.

On a public website, look for repeated layouts and interchangeable imagery that weaken the subject. When judging a distinctive direction, temporarily hide the name and logo and ask what observable choices still express the brief. Use this as a diagnostic, not proof that a design is original or a reason to make routine controls unfamiliar.

## Output record

```text
Surface:
Viewports and modes:
States inspected:
Category anchors and evidence:
Total:
Automatic rejections:
Categories below half weight:
Verdict:
Top repairs in operating-method order:
```
