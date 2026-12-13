# Design Guide

A practical reference for producing high-fidelity design work, interactive prototypes, and design-system–driven UI. Written as a working manual — read it cover to cover once, then dip in by topic.

---

## How to use this guide

Each chapter is self-contained but they reinforce each other. If you only have time for three things, read:

1. **[01 — Design Process](./01-design-process.md)** — the workflow that makes everything else possible
2. **[03 — Hi-Fi Design Principles](./03-hi-fi-design.md)** — the bar to clear
3. **[18 — Common Pitfalls](./18-common-pitfalls.md)** — the mistakes that mark work as "generated" instead of "designed"

After that, jump to the topic you're working in.

---

## Contents

### Foundations

- **[01 — Design Process](./01-design-process.md)** — End-to-end workflow from brief to delivery
- **[02 — Asking the Right Questions](./02-asking-questions.md)** — Discovery, scoping, and avoiding rework
- **[03 — Hi-Fi Design Principles](./03-hi-fi-design.md)** — What makes a design feel real and considered

### Craft

- **[04 — Typography](./04-typography.md)** — Type selection, scales, rhythm, micro-typography
- **[05 — Color](./05-color.md)** — Palettes, tokens, OKLCH, dark mode, accent strategy
- **[06 — Layout & Spacing](./06-layout-and-spacing.md)** — Grids, rhythm, alignment, hierarchy
- **[07 — Content & Copy](./07-content-and-copy.md)** — Microcopy, tone, voice, content modeling
- **[08 — Imagery & Iconography](./08-imagery-and-icons.md)** — Photo, illustration, icon systems
- **[09 — Motion & Animation](./09-motion-and-animation.md)** — Easing, choreography, restraint
- **[20 — Living Illustrated Scenery](./20-living-illustrated-scenery.md)** — Registered artwork, responsive layers, sprites, 2.5D relighting, and optional transitions
- **[21 — Real-Time 3D & Shaders](./21-realtime-3d-and-shaders.md)** — Persistent scroll worlds, scene ledgers, Retina DPR/composer sizing, optical shaders, and WebGL lifecycle budgets

### Prototyping

- **[10 — Interactive Prototypes](./10-interactive-prototypes.md)** — Building things that feel real
- **[11 — State, Persistence & Data](./11-state-and-data.md)** — Realistic state, persistence, sample data
- **[12 — Forms & Inputs](./12-forms-and-inputs.md)** — Validation, error states, multi-step flows

### Systems

- **[13 — Working with Design Systems](./13-design-systems.md)** — Reading, using, and extending systems
- **[14 — Variations & Tweaks](./14-variations-and-tweaks.md)** — Offering options without losing focus
- **[15 — Decks & Presentations](./15-decks-and-presentations.md)** — Slide design and narrative structure

### Quality

- **[16 — Accessibility](./16-accessibility.md)** — Color contrast, focus, keyboard, screen readers
- **[17 — Responsive & Device-Aware Design](./17-responsive-design.md)** — Breakpoints, touch, device frames
- **[18 — Common Pitfalls](./18-common-pitfalls.md)** — Anti-patterns and how to avoid them
- **[19 — Pre-Delivery Checklist](./19-checklist.md)** — Run through this before calling anything done

---

## Core beliefs

A handful of principles underpin everything in this guide. If you remember nothing else:

1. **Context beats invention.** Start from real material — a system, a brand, a codebase, a reference. Pure invention almost always produces generic work.
2. **Constraints make work better.** A locked palette, a fixed grid, a defined type scale — these accelerate decisions and raise the floor.
3. **Specificity sells fidelity.** Real copy, real numbers, real images. Lorem ipsum and "Headline goes here" reveal a half-finished design.
4. **Restraint is the move.** One accent color used confidently. One typeface used across a scale. One motion language. The temptation is always to add more.
5. **Show the work early.** A rough scaffold reviewed at 30% beats a polished file reviewed at 90%. Iteration is cheaper than rework.
6. **Variations should be comparable.** Place options side by side. Don't ship variations as separate files the reviewer has to mentally A/B.
7. **Every element earns its place.** If you can't say why something is there, take it out.

---

## Conventions in this guide

- **Code samples** are illustrative — adapt to whatever stack you're working in.
- **Numerical recommendations** (sizes, spacing, contrast ratios) are starting points, not laws. Defend deviations; don't drift into them.
- **"You"** means the designer doing the work. **"The user"** or **"the reviewer"** means the person you're designing for or with.
- Where a section gives a list of options or trade-offs, the order is usually intentional — earlier items are the more common right answer.

---

*This guide describes an approach, not a rulebook. Every project has its own gravity. Adapt the principles; don't apply them mechanically.*
