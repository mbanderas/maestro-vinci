# Reference Engine annotations (2026-08-12 and 2026-12-11 cohorts)

## Evidence status

This catalog contains derived design and motion observations from 41 public sites across two bounded capture cohorts:

- **Cohort 1 (2026-08-12):** 24 public sites captured across desktop, mobile, and full-page contact sheets, pixel-inspected by Codex and a second independent visual judge.
- **Cohort 2 (2026-12-11):** 17 additional public sites captured across desktop hero (`1440x900`), desktop mid-scroll (`1440x900`), and mobile (`390x844`) with live DOM font/animation telemetry in headless Chrome, pixel-inspected before admission to close non-dev-tool, dashboard, and motion-choreography gaps.

All entries are advisory external anchors. They are not house voices, accessibility certifications, performance claims, conversion claims, or permission to clone protected identity. Raw screenshots remain local and unbundled; none are redistributed here.

## Collection adjudication

- Admit **37 sources** for bounded positive retrieval (20 from Cohort 1 + 17 from Cohort 2). Keep `nextjs.org`, `ui.shadcn.com`, `vercel.com`, and `www.typewolf.com` as context-only or anti-template evidence (41 total entries).
- Exclude Garden versions/design routes, Linear `/homepage`, Stripe contact, and Pentagram work from positive retrieval (Cohort 1 sparse/obstructed captures).
- Note on Cohort 2 caveats observed in pixels: `www.figma.com` showed a dark cookie card overlapping the bottom of its mobile capture while desktop hero and mid-page workspace captures remained clear; `mercury.com` desktop hero and mid-page product walkthrough were crisp while in-place viewport resize without reload clipped its hero headline on mobile (fresh mobile viewport loads are required when testing).
- Do not promote any source into `references/positive/`; none is a Designer-owned voice.
- Cap retrieval at two matched sources per phase and three per task.
- Use at most one developer-tool or design-system source unless the target belongs to that category.
- Prefer transferable relationships: hierarchy, density, pacing, task structure, responsive change, information architecture, proof sequencing, and motion choreography (`motion-patterns.md`).
- Exclude logos, brand marks, exact copy, proprietary product imagery, illustrations, code, and distinctive brand assets from transfer.

## Rejected capture sources

### Cohort 1 (2026-08-12) — 6 rejected

- `1password.com`: consent layer obscured primary composition.
- `ourworldindata.org`: loading skeleton and consent layer obscured content.
- `wise.com`: consent layer obscured primary composition.
- `www.ikea.com`: large consent panel obscured every retained route.
- `www.nike.com`: modal consent layer obscured every retained route.
- `www.starlingbank.com`: consent modal obscured every retained route.

### Cohort 2 (2026-12-11) — 13 rejected or omitted

- `www.rimowa.com/us/en/home`: returned edge `"Access Blocked"` response.
- `nothing.tech`: full-screen consent overlay obscured primary composition.
- `fellowproducts.com`: large centered privacy notice obscured primary hero CTA and grid.
- `www.polestar.com/global/`: centered cookie modal obscured the hero vehicle composition.
- `ramp.com`: unpainted hero canvas on initial capture and large centered consent modal obscured mid-page cards.
- `ouraring.com`: hero headline captured mid-blur transition alongside a bottom cookie bar.
- `lusion.co`, `obys.agency`, `locomotive.ca/en`: captured inside splash preloaders or intro kinetic text screens before primary content settled under software rendering (used as anti-pattern evidence in `motion-patterns.md` for why commercial sites need coherent first-paint frames).
- `basement.studio`: WebGL-heavy capture timed out during screenshot under CPU rendering.
- `pitch.com`: hero captured mid-blur over a purple gradient backdrop.
- `fey.com`: redirected to an acquisition announcement splash page.
- `www.framer.com`: omitted from positive expansion to avoid re-tilting the catalog toward dark website-builder/dev tools and due to bottom-left cookie overlap on mobile.

Rejection concerns capture quality, obstruction, first-paint settle, or corpus balance, not the overall merit of the source website.

## Evidence boundary

Cohort 1 retains its original Design Reference Engine custody record (`56` engine screens recorded separately outside this package). Cohort 2 adds direct headless-Chrome desktop hero, desktop mid-scroll, mobile, and DOM telemetry observations adjudicated strictly from rendered pixels. Neither cohort establishes universal legal rights, live accessibility compliance, or permanent design state.

## Residual collection gaps

Cohort 2 substantially rebalances the catalog across consumer hardware, industrial design, architecture, hospitality, museums, editorial lifestyle, live analytics dashboards, data visualization, visual curation, presentations, and interactive motion systems. Clinical healthcare, heavy industrial B2B, non-Latin script editorial systems, and native mobile OS consumer apps remain lighter and should not be inferred from this corpus alone.
