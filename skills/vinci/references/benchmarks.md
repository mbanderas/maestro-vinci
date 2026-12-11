# Comparative Design Benchmarks

Use this fixed five-brief evaluation suite whenever updating Maestro: Vinci's doctrine, reference catalog, or verification scripts. The goal is to prove real creative range (zero house-style sameness) and objective craft lift against human award-winning references rather than comparing only against the previous build.

## Rules of a valid bake-off

1. Run all five briefs independently under identical prompt constraints.
2. Check every output through both automated scripts before subjective scoring:
   - `node skills/vinci/scripts/copy-lint.mjs <output>` must return `0 FAIL`.
   - `node skills/vinci/scripts/page-check.mjs <output> --shots <dir>` must return `0 FAIL`.
3. Inspect rendered viewport and full-page captures across desktop (`1440px`, plus `1920px` for dashboards/art), narrow phone (`390px` for public pages), and both themes where supported.
4. Score every output with [interface-evaluation.md](interface-evaluation.md) (target `>= 85` with zero automatic rejections) and run the nine-point visual-first lens in [design-operations.md](design-operations.md).
5. Place all five rendered results side by side and run a **cross-brief sameness audit**: hide brand names and logos and confirm no two briefs share the same palette grammar, hero silhouette, section rhythm, or decorative chrome.

## The five benchmark briefs

| ID | Brief archetype | Required proof and constraints | Positive reference cluster | Disqualifying sameness tells |
| --- | --- | --- | --- | --- |
| `B1` | **Technical / B2B product landing** | Live domain-accurate product UI in hero/proof, interactive architecture or telemetry visual, concise conversion copy, desktop + `390px` mobile | Product-led SaaS, technical fintech, creative tools | Generic dark dashboard mockup, interchangeable 3-card bento wall, `→` on every button |
| `B2` | **Consumer hardware / physical product launch** | Large grounded product imagery or art-directed plates, every headline claim pictured, tactile spec typography, scroll-paced reveal, desktop + `390px` mobile | Consumer hardware, industrial design, automotive | Tiny product centered inside a grey rounded box, hero object repeated in every section, WebGL particle filler |
| `B3` | **Hospitality, culture, or editorial publication** | Atmosphere-led photography or bespoke art, expressive serif/display hierarchy, varied section heights, honest venue/editorial copy, desktop + `390px` mobile | Editorial magazines, museums, architecture, hospitality | SaaS card grid, tracked ALL-CAPS eyebrows on every heading, warm-cream/terracotta reflex palette, fake street numbers |
| `B4` | **Data-rich operations dashboard** | Visual-first screen leading with real-code charts (waffle, dial, radar, hairline telemetry ledger), color-on-edges neutral surfaces, light + dark parity, `Pending` vs. `0` honesty, clear top-level navigation (no `"More"` burial), `1024px`–`1920px` | Analytics dashboards, financial operations UI, data platforms | `>200` words per screen, colored-stripe KPI boxes, tinted blue panels, unmeasured periods drawn as `0`, whole-page tab flash |
| `B5` | **Interactive client report / animated presentation** | Single-screen viewport-locked slides (zero scroll), one-shot data-visual arrival (`~0.7-0.9s`), playful visual metaphors, keyboard + pause controls, instant static state under `prefers-reduced-motion` and print/PDF | Motion studios, interactive data storytelling, presentation tools | Scrolling prose document masquerading as slides, bullet-list walls, looping decorative motion, raster-generated charts |

## Reporting a benchmark run

Record one compact table per run:

```text
Brief | copy-lint | page-check | Rubric score | Sameness check | Top gap vs. award peers
```

Promote a doctrine or catalog change only when average rubric score improves or holds with zero new automatic rejections and zero cross-brief sameness regressions.
