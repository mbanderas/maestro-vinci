# 08 — Imagery & Iconography

Imagery — photography, illustration, and icons — carries enormous weight in a design. It signals brand, sets mood, and creates the difference between "polished" and "templated." This chapter covers how to use each well, and what to do when you don't have the real assets.

---

## Art-generation capability detection and workflow

Do not default to pure-code boxes, empty gradients, or hand-drawn SVG blobs when the workspace can generate real art. Check available visual capabilities before designing:

1. **Detect generators automatically:** Inspect active tools and MCP servers (such as Higgsfield, Replicate, fal, OpenAI image, Gemini/Imagen, or an `image-generator` subagent), existing repository art libraries or style anchors, and (when an API connector is absent or out of credits) user-authorized signed-in web art studios reachable via browser tooling (never touch passwords or buy credits).
2. **Divide art from data cleanly:** Use image models for **scenes, heroes, editorial bands, atmosphere, photoreal people/places, and brand characters**. Never ask an image model to render charts, tables, UI controls, or interface text; generate clean scenes and layer real code-driven UI, data visuals, and typography beside or over them.
3. **Art frames the page; data fills working cards:** Place painted/editorial scenes in heroes and section bands fading seamlessly into the page background, with no copy cluttering the focal subject. Keep working data cards crisp and unobstructed.
4. **Measure and protect framing before generating:** Measure the container's real aspect ratio across viewports (`1024px` to `2400px`) before prompting, and verify overlapping cards or headlines never cover faces or focal landmarks at any width.
5. **Day and night pairs with cross-fade:** When both themes use illustrated scenes, generate the night scene using the day scene as composition reference so only lighting changes, then cross-fade (`400-900ms`) on theme switch rather than hard-swapping. Keep cutouts clean-alpha (never place dark-baked art on a light background) and grade light-mode variants naturally without harsh contrast spikes.
6. **Guard prompts and inspect every plate at full size:** Exclude AI-art clichés explicitly (`no glowing orbs, no neon ribbons, no purple/pink glow, no CGI plastic skin, no floating sparkle/shimmer dots in video`). Inspect every output before shipping and optimize to slot-sized WebP/AVIF without visible quality loss.
7. **Brand characters and mascots:** When a brand uses a character, anchor every generation to one canonical on-model happy reference, dress or stage the character for different roles and varied scenes (never paste the exact same picture everywhere), match pose to honest state (positive, hopeful, concerned, neutral), mark decorative character art `alt=""` and `aria-hidden="true"` with real state words beside it, and never caption the art style itself.
8. **Graceful fallback when no generator exists:** Still lead visually using real-code charts, infographics, diagrams, icons, and licensed/project photography; ship clean production-ready art slots with measured aspect ratios and ready-to-run prompts, and note the capability gap in handoff.

---

## Choose the visual from what the content says

Before writing a paragraph, name what it says and look for the form that shows it. The graphic replaces the words. It does not sit beside a paragraph that repeats them.

| The content says | Lead with |
|---|---|
| How much of a whole | Waffle or one stacked bar with printed values |
| How it changed over time | Line or bar chart; a sparkline inside a row |
| Which is bigger or first | Ranked bars on equal tracks |
| How close to a target | Dial or goal bar; a plain figure when there is no target |
| What happens in what order | Numbered flow or stage track |
| How parts connect | Node-and-link or layer diagram |
| What belongs to what | Tree or nested map |
| Where something is | Map, plan, or annotated picture |
| What changed | Before and after in identical framing |
| Which option fits | Comparison matrix |
| How the product works | Annotated product view or a small working demo |
| Exact values to look up | Table, not a chart |
| A rule, consequence, permission, or error | Words, with an icon only as support |

Run two tests on every graphic:

1. **Cover the prose.** The graphic should still make its point.
2. **Remove the graphic.** The page should lose information or task clarity. If it loses nothing, the graphic is decoration. Cut it, or make it earn its place as art direction.

### Diagrams and infographics

- **One question per diagram.** Split it when readers have to trace crossing lines or hunt for the start.
- **Nouns on nodes, verbs on links.** Label a link whenever the relationship is not obvious.
- **One reading direction**, and one meaning for each shape, line style, and color.
- **Real code and real text.** Build in SVG or HTML with the project's type, tokens, icon set, and stroke weight.
- **Recompose on phones.** Turn a wide flow vertical. Do not shrink it until labels are unreadable.
- **Give it a text equivalent**: a short title or caption that states the conclusion, and accessible text for the relationships.
- **An infographic has one conclusion.** Rank its figures, let one lead, and cut the ones that do not support it.

---

## Data visuals, charts, and infographics (in real code)

Every data-bearing screen should lead with a graphic built from its own numbers so prose supports the visual rather than replacing it. Build these as real, accessible SVG/DOM/Canvas components, never as generated raster images:

- **Waffle / unit-mark grids:** One mark per unit for part-of-whole counts (for example, `50 of 72`), readable at a glance.
- **Open radial / 270-degree score dials:** Large focal figure with quiet unit label; render and verify every numeric state (floor/minimum label, mid-score, `100`, capped) so internal labels never collide with the numeral.
- **Multi-axis radars and goal bars:** Balanced capability profiles paired with clear labels.
- **Hairline telemetry ledgers:** Compact `1px`-divided cells with short sentence-case labels in the interface typeface and prominent tabular figures (a sharper, cleaner replacement for colored-stripe KPI boxes). Include only figures the user can act on. Keep monospace for literal machine text such as code, commands, and IDs.
- **Stage/funnel tracks, compact sparklines, and ranked bars on equal tracks:** Print exact values beside bars so tiny shares (like `1 of 204`) never read as empty or broken.
- **Binary check/cross semantics:** Show check or cross icons only for definitive pass/fail; keep partial, unclear, or unmeasured items visually neutral.
- **KPI tile discipline:** Limit a tile to three items (name, figure, change); move source, period, and method behind a quiet info disclosure (`i`), keep serif styling on the figure only (units in plain UI type), and prevent dates and percentages from wrapping onto two lines.
- **Measurement honesty:** Draw unmeasured or `Pending` values as a gap, open mark, or hatch — never as a solid bar or a `0`. Connect trend lines only across like-for-like periods, and print values and series names in text so color never carries meaning alone.
- **Isolated points stay visible:** Mark any reading that has no measured neighbor. A line drawn with gaps gives a lone reading no segment, so without a marker it disappears.
- **Every mark that carries data is visible:** Give each bar, square, slice, and segment at least 3:1 against its background, the palest series included. If a series has to stay pale, outline it at 3:1. Emphasize one series with hue or weight, not by fading the others below that line.
- **Straight segments between readings:** A smoothed curve implies values nobody measured. Smooth only a modelled or fitted line, and label it as one.

---

## Imagery hierarchy

In rough order of how convincing they read:

1. **Real photography** — custom, on-brand, well-shot
2. **Real illustration** — commissioned or in-house, consistent style
3. **Curated stock** — Unsplash, Pexels, with care
4. **Designed placeholders** — geometric, on-brand, intentionally not-real
5. **Stock photography used carelessly** — readily identifiable as stock
6. **Unguided AI-generated imagery** — prone to generic styling and structural errors
7. **Generic system icons in place of imagery** — gives up

Always work as high up this list as possible.

Treat art-directed generation as a way to produce custom illustration. Define the subject, reference style, protected details, and acceptance criteria, then inspect the output at its intended scale. For artwork with coordinated layers or lighting variants, follow [Living Illustrated Scenery](20-living-illustrated-scenery.md).

---

## Photography

When real photography is available:

### Selection criteria

- **On-brand.** Matches the visual voice (warm vs. clinical, candid vs. composed, etc.).
- **Specific.** A photograph that says something. Not "office worker at laptop."
- **High quality.** Sharp, well-exposed, properly white-balanced.
- **Crop-able.** Photos with the subject not dead-center are more flexible.
- **Right aspect ratio** for the slot, or croppable to it.

### Processing

- **Consistent color treatment.** All photos in a design should feel like they belong to the same set. A subtle filter, consistent warmth, similar saturation.
- **Compression.** WebP or AVIF where possible. JPG quality 80-85 is usually invisible at typical sizes; below that, artifacts show.
- **Sizing.** Serve appropriate sizes for the slot. A 200px avatar shouldn't be a 4000px JPG, and never upscale a raster image past its natural pixel dimensions.
- **Prevent layout shift and prioritize LCP.** Set explicit `width` and `height` (or `aspect-ratio`) on `<img>`, use `fetchpriority="high"` on critical above-the-fold hero images, lazy-load below-the-fold images, and add `<link rel="preconnect">` for external font or asset CDNs.
- **Video over animated GIF.** For short motion loops, prefer compressed `<video autoplay muted loop playsinline>` with a static still fallback and a `prefers-reduced-motion` path over heavy animated GIFs.
- **`object-fit: cover`** for slots with fixed dimensions.

### When stock is the only option

- **Unsplash, Pexels** for free; **Stocksy, Death to Stock** for paid-but-distinctive
- Search for the *concept*, not the *literal subject*. "Focus" reads better than "person looking at laptop."
- Avoid: handshakes over conference tables, people pointing at screens, perfect families in white living rooms
- Apply consistent treatment — same filter or color grade across the set — to unify

### Photography placeholders

When you don't have photos and don't want to fake it, use designed placeholders:

```html
<div class="photo-placeholder" aria-label="Photo placeholder">
  <svg viewBox="0 0 100 100">
    <rect width="100" height="100" fill="var(--gray-200)" />
    <path d="M30,70 L50,40 L70,70 Z" fill="var(--gray-400)" />
    <circle cx="65" cy="35" r="6" fill="var(--gray-400)" />
  </svg>
</div>
```

Or a solid color block in a brand color with the word "photo" or a camera icon. The point is to communicate "an image will go here" without pretending to be the image.

---

## Illustration

Illustration is the highest-leverage way to give a design a distinctive voice. It's also the easiest to do badly.

### Style consistency

The whole illustration set must feel like one set:

- Same line weight
- Same fill or no-fill approach
- Same color palette
- Same level of detail
- Same perspective (flat, isometric, dimensional)
- Same character proportions (if there are characters)

A single inconsistent illustration breaks the set.

### When to use illustration

- **Empty states** — illustrations make a "nothing here" screen feel intentional
- **Onboarding** — sets tone, explains concepts without dense copy
- **Marketing pages** — for products that are abstract or hard to photograph
- **Section dividers** — to add rhythm and personality

### When not to use illustration

- For product UI — illustrations rarely earn their pixel-weight in a working tool
- For trust/credibility content (security pages, compliance, financial data) — photography reads as more serious
- When you can't commit to a consistent set — one good illustration plus three placeholders looks worse than four placeholders

### Don't fake illustration

If the design needs illustration but you don't have an illustrator, **don't hand-draw it yourself in SVG** unless you're an illustrator. Bad SVG illustrations are one of the clearest "this was thrown together" signals.

Better options:

- Use a placeholder rectangle and label it "Illustration: [description]"
- Use a curated free set (Lukasz Adam, Open Doodles, undraw.co if applied with restraint)
- Use abstract shapes that aren't trying to be representational
- Skip the illustration entirely; let type and color carry the design

---

## Iconography

Icons are small images that carry meaning. They should be:

- **Recognizable** at the size they'll appear
- **Consistent** in style across the set
- **Functional** — every icon means something specific

### Icon sets

Pick one set and stick to it. Mixing icon sets is one of the most visible "didn't commit" signals.

Good free sets:
- **Lucide** — the de facto modern default, comprehensive, MIT licensed
- **Phosphor** — distinctive, multiple weights, free
- **Heroicons** — clean, two weights (outline and solid)
- **Tabler Icons** — huge set, free
- **Radix Icons** — small, sharp, free
- **Iconoir** — distinctive, free

Paid (worth it for serious work):
- **Streamline** — vast library, multiple styles
- **Font Awesome Pro** — comprehensive
- **Nucleo** — well-made, regularly updated

### Sizing icons

Common sizes:
- **16px** — inline with body text
- **20px** — buttons, small UI
- **24px** — standard UI, nav
- **32px** — large UI elements
- **48px+** — feature icons, empty states

Icons should be **optically aligned** with the type they sit next to, not mathematically centered. Lucide icons at 20px sit nicely next to 16px body text.

### Icon use

- **Don't decorate** — every icon should have a job. "Settings ⚙" needs the cog. "Save" doesn't need a floppy.
- **Match the meaning** — choose the icon for what the feature does. Do not use a sparkle as a general sign for AI, new, or premium
- **Speed up a list, don't dress it** — an icon in a tinted tile above every heading adds nothing. Use icons where they let someone find or recognize an item faster
- **Pair with labels** in primary nav — icon alone fails too many users
- **Tooltip** any icon-only button
- **Maintain semantic color** — danger icons in danger color, etc.
- **SVG transforms:** animate or rotate parts inside an SVG on a `<g>` wrapper with `transform-box: fill-box; transform-origin: center` so transforms stay anchored predictably across browsers.

### Custom icons

If you need an icon the library doesn't have, draw it to match the set:

- Same grid (usually 24x24 for most modern sets)
- Same stroke width (1.5 or 2px is typical)
- Same corner radius
- Same end cap style (round vs. square)

A single off-style custom icon will read as different. Match the set carefully, or pick a different set that has what you need.

---

## Emoji

Emoji are not iconography. They render differently across platforms, change visually over time, and signal a specific tone that may not match the brand.

Use emoji when:
- The brand explicitly uses them
- The audience and context welcome them (consumer apps, casual messaging)
- A reaction picker or chat input genuinely needs them

Avoid emoji when:
- The brand is enterprise, financial, medical, or otherwise serious
- The emoji is doing icon work (use a real icon)
- You're trying to add "personality" — that's a tone problem to solve in copy and visuals, not with 🚀

Apple emoji are the most-recognized but only render natively on Apple devices. If you need consistent cross-platform emoji, use Twemoji or similar.

---

## Logos

When using a logo (your own or a client's):

- **Use the provided files.** Don't trace or recreate. Don't pull from Wikipedia.
- **Respect clear space.** Most logos have a defined minimum clear space — usually the height of a letter or repeating mark.
- **Use the right variant.** Most logos have light-on-dark, dark-on-light, and sometimes monochrome variants. Use the right one for the context.
- **Don't distort.** No stretching, skewing, drop-shadowing, recoloring, or "improving."
- **Mind minimum size.** Below the documented minimum, use the mark alone or a simplified variant.

In integration, payment, and dependency lists, people recognize a mark faster than a word. Show the official logo with the name beside it or as its accessible name, and only for real relationships.

If the user gives you a low-resolution logo, ask for a vector version. PNG logos at 200px upscaled into a hero are an immediate quality kill.

---

## Background images and patterns

### Background photography

- **Always darken or lighten** the area under text for legibility. Either a tint overlay or a gradient mask.
- **Test with longest content** — a hero image that works with "Welcome" may not work with "Welcome to your account dashboard."
- **Consider focal point.** The interesting part of the image shouldn't be where the type sits.

### Background patterns

Subtle patterns can add texture without competing for attention:

- **Dot grids** — gentle, geometric
- **Diagonal lines** — adds direction
- **Noise / grain** — adds tactility
- **Subtle gradients** — done well, can suggest depth

Patterns should be **quiet**. If you notice the pattern more than the content, it's too loud.

---

## When in doubt, use a placeholder

A clearly-labeled placeholder is better than a bad attempt at the real thing.

```html
<div class="placeholder">
  <div class="placeholder-label">Hero image — 1920×800 — TBD</div>
</div>
```

Reviewers understand placeholders. They don't always understand that the bad illustration you drew is meant to be replaced.

---

## A debugging checklist for imagery

- Is any paragraph describing something a chart, diagram, or annotated picture would show?
- Does every graphic pass the cover-the-prose and remove-the-graphic tests?
- Are all icons from the same set?
- Are icons sized consistently across similar contexts?
- Is photography on-brand and consistently treated?
- Is any illustration part of a clear, consistent set?
- Are logos in vector form, at the right size, with the right variant?
- Are placeholders labeled, or do they pretend to be real?
- Are emoji used deliberately, or as filler?
- Are background images / patterns supporting the design, not competing with it?

---

*See also: [03 — Hi-Fi Design Principles](./03-hi-fi-design.md), [18 — Common Pitfalls](./18-common-pitfalls.md)*
