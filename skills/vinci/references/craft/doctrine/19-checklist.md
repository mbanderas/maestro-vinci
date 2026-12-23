# 19 — Pre-Delivery Checklist

Run through this before calling any design done. It takes about 10 minutes and catches 80% of the issues that show up in review.

This is a unified checklist drawn from every chapter — use it as a final scan, not a substitute for reading the relevant chapters during design.

---

## System and consistency

- [ ] Every value (color, type, spacing, radius, shadow) comes from a token or scale
- [ ] No one-off pixel values (17px, 23px, etc.)
- [ ] Typeface choice is deliberate (not a default)
- [ ] Two or fewer typefaces in use
- [ ] One primary color, used like punctuation
- [ ] Functional colors (red, green, amber) used only for their semantic meaning
- [ ] Density is consistent across the whole design
- [ ] Radius treatment is consistent (no random mix of sharp and rounded)

---

## Typography

- [ ] Type comes from a defined scale
- [ ] Line-height appropriate for size (tight for big, loose for small)
- [ ] Body copy has reasonable measure (45-75 characters per line)
- [ ] `text-wrap: pretty` on paragraphs, list items, labels, captions, and table cells
- [ ] Reading text is 14px or more; 12–13px only for axis ticks and brief metadata
- [ ] `text-wrap: balance` on headlines
- [ ] Tabular numerals on any numeric column
- [ ] Smart quotes, em dashes, ellipses (not typewriter substitutes)
- [ ] No more than 2-3 weights in use
- [ ] No fake bolds (synthesized from a single weight)
- [ ] Font is fully loaded before content shows (no FOIT/FOUT issues)

---

## Color

- [ ] Body text contrast at least 4.5:1
- [ ] Large text contrast at least 3:1
- [ ] Field edges, icons, and every data mark at least 3:1, in each theme
- [ ] Color never the sole indicator of meaning
- [ ] No pure black on pure white (use off-black on off-white)
- [ ] Dark mode (if applicable) lifts background, drops text, sets `color-scheme: dark`, and styles native `<select>` surfaces explicitly
- [ ] Gradients (if any) earn their place

---

## Layout

- [ ] Spacing values come from a scale
- [ ] Siblings spaced via `gap`, not margins
- [ ] Every element shares an edge or center with another
- [ ] Whitespace used intentionally
- [ ] Hierarchy is unambiguous on first look
- [ ] One focal element per major section, unless equally important tasks share the lead
- [ ] Vertical rhythm consistent across the design
- [ ] Flex children that truncate have `min-width: 0`; fixed avatars/icons have `flex-shrink: 0`
- [ ] Each control sits beside what it changes
- [ ] Product UI shows its main content, primary action, and what applies to this user on a short laptop viewport (such as 1440 x 780)

---

## Content

- [ ] No lorem ipsum, no "Headline goes here"
- [ ] Real copy or plausible placeholder
- [ ] Specific names, numbers, dates (not "John Smith, $1,234" and not LLM default-cast names like Maya, Priya, Marcus, Acme, Northwind)
- [ ] Locale-aware dates/numbers/plurals (`Intl.*`, absolute dates after 7 days, `translate="no"` on brand/code tokens)
- [ ] Free of 2nd-gen AI copy tells (virtue words, invented specifics, hero-vs-microcopy mismatch, stale copyright year)
- [ ] Voice and tone match the brand
- [ ] No throat-clearing ("Please," "kindly," "very," "just")
- [ ] No marketing copy in product UI
- [ ] No "click here," "learn more," "coming soon"
- [ ] Sentence case for most UI
- [ ] All required content (logos, footers, mandated copy) present
- [ ] Deletion pass done: no sentence, sublabel, badge, count, or border the user can act without
- [ ] Every fact, limit, and instruction in the brief is still stated on the page
- [ ] No review controls ("Preview states", failure toggles) in the delivered page
- [ ] One term per concept across navigation, headings, buttons, and errors
- [ ] Visual-first density: screens lead with graphics/charts/art from their own data where appropriate; no timid qualifiers, internal state/model leakage, or duplicated claims

---

## Imagery, art, and data visuals

- [ ] Detected art/image generators used for scenes/heroes/characters where helpful (never raster-generated charts or UI text)
- [ ] Art frames without obstructing data; faces/focal points unobstructed across 1024px to 2400px; clean alpha cutouts; matched day/night pairs cross-fade on theme switch
- [ ] All charts/infographics built in real code with printed values, semantic series colors, and measurement honesty (`Pending`/hatched never drawn as `0`; no stale "Example" chips on live data)
- [ ] Each graphic form matches what the content says, replaces prose instead of repeating it, and has a text equivalent
- [ ] Isolated readings are marked; measured points join with straight segments
- [ ] All icons from the same set
- [ ] Icons sized consistently for context
- [ ] Photography on-brand and consistently treated
- [ ] Illustrations form a clear, consistent set (if used)
- [ ] Logos in vector form at the right size, with the right variant
- [ ] Placeholders labeled as placeholders (no pretending)
- [ ] Emoji only where deliberately on-brand
- [ ] No bad hand-drawn SVG illustrations

---

## States and edges

- [ ] Empty state designed (where relevant)
- [ ] Loading state designed (where relevant): one skeleton matching the final layout, no empty-state flash
- [ ] Error state designed (where relevant)
- [ ] Hover, focus, active, disabled states for all interactive elements
- [ ] Hover, selected, and loading states move nothing (no font-weight change on selection)
- [ ] Clickable rows open from the whole row and look clickable at rest; long lists are capped
- [ ] Long-content edge case handled (200-char title, 50-item list)
- [ ] Short-content edge case handled (1-char name, 1-item list)
- [ ] Permissions / access states considered

---

## Interactivity (for prototypes)

- [ ] State persists across refresh and stateful views (filters, tabs, pagination) sync to the URL
- [ ] At least one full flow works end-to-end
- [ ] Form validation actually validates
- [ ] Form submission has loading, success, error states
- [ ] Navigation works in both directions (forward and back)
- [ ] Sample content is realistic and diverse
- [ ] Reset / fresh-start option exists
- [ ] Real-feeling sample data (not all "Item 1, Item 2, Item 3")

---

## Motion (where applicable)

- [ ] Easing responsive (`ease-out` for UI entries and exits; `ease-in-out` for on-screen movement; no sluggish `ease-in` exits)
- [ ] High-frequency and keyboard-initiated actions stay instant (no animation)
- [ ] Interactive animations are interruptible mid-flight (CSS transitions/`@starting-style` or springs; closing overlays set `pointer-events: none`)
- [ ] Data-visual arrival choreography plays once (~0.7-0.9s), never loops, causes zero layout shift, and settles instantly under reduced motion/print/PDF
- [ ] Tab/view switches cross-fade smoothly without whole-page flash; working indicators run only during real activity; no auto-opening modals
- [ ] Duration appropriate (UI under 300ms; drawers/modals/toasts up to 400-500ms)
- [ ] No `transition: all` and no scaling from `scale(0)`
- [ ] Motion explains a real state change
- [ ] Animation choreographed (related elements feel related; popovers anchored to trigger)
- [ ] `prefers-reduced-motion` respected
- [ ] No motion for decoration

---

## Forms (where applicable)

- [ ] Labels above inputs (not placeholder-only)
- [ ] Required fields marked
- [ ] Helper text only where the label cannot do the job
- [ ] Touch targets at least 44px on mobile
- [ ] Font-size at least 16px on mobile (prevents iOS zoom)
- [ ] Autocomplete, `inputmode`, `enterkeyhint`, and `spellcheck="false"` (on codes/emails/usernames) set; paste is never blocked
- [ ] Validation timing makes sense (on blur or submit, not on every keystroke)
- [ ] Error messages specific and actionable; first invalid field receives focus on submit; failed saves preserve drafts
- [ ] Submit has loading, disabled, success, error states
- [ ] Form survives back navigation

---

## Accessibility

- [ ] All text meets 4.5:1 contrast (body) / 3:1 (large)
- [ ] All interactive elements have visible focus rings and are not obscured by sticky headers/footers (`scroll-margin-top` on anchors)
- [ ] Whole page navigable by keyboard
- [ ] Semantic HTML (`<button>`, `<a>` preserving Cmd/middle-click, `<input>`, headings in order)
- [ ] Form inputs have associated labels
- [ ] Icon-only buttons have `aria-label`
- [ ] Errors programmatically linked to fields (`aria-describedby`)
- [ ] Touch targets at least 44px
- [ ] Color is never the sole indicator of meaning
- [ ] Images have `alt` text (or `alt=""` if decorative)
- [ ] `lang` attribute set on `<html>`
- [ ] Page works at 200% browser zoom without horizontal scroll
- [ ] No autoplay video with sound

---

## Responsive

- [ ] Tested at 320px (smallest phone)
- [ ] Tested at 768px (tablet)
- [ ] Tested at 1024px (small laptop)
- [ ] Tested at 1440px (typical desktop)
- [ ] Tested at 1920px+ (large desktop)
- [ ] No horizontal scroll at any width
- [ ] Touch targets 44px+ on mobile
- [ ] Body and mobile input text 16px+ to avoid iOS zoom (never `user-scalable=no`)
- [ ] Hover styles gated behind `@media (hover: hover) and (pointer: fine)` with `:active` touch feedback
- [ ] `100svh` (heroes) / `100dvh` (app shells), `touch-action: manipulation`, `overscroll-behavior: contain` on overlays, and `env(safe-area-inset-*)` where needed
- [ ] Navigation adapts (drawer, bottom bar, sidebar) for size; no primary areas buried in "More", no single-item dropdowns, no stray nav scrollbars, and consistent clickable-button grammar
- [ ] Layout holds at 200% browser zoom

---

## Decks (where applicable)

- [ ] One idea per slide (or split)
- [ ] Type sizes appropriate (24px+ body at 1920×1080)
- [ ] Consistent layout system across the deck
- [ ] Section dividers break the rhythm
- [ ] At least one hero / statement slide at a key beat
- [ ] Charts state the takeaway in the title
- [ ] Sources cited where claims are made
- [ ] Speaker notes (if presenting live)
- [ ] No 3D charts, clip-art, or spinning transitions
- [ ] Tested at projection / share size

---

## Technical hygiene

- [ ] Console clean (no errors, no warnings)
- [ ] No broken images
- [ ] No broken links
- [ ] All custom fonts loaded (no fallback to Times/system font) and viewport + full-page captures verified across states and themes
- [ ] Removed UI left no dead handlers, styles, queries, strings, or flags
- [ ] Page loads in reasonable time
- [ ] Works in the target browser(s)
- [ ] Works at the target devices and sizes

---

## Process

- [ ] Reviewer has seen at least one in-progress version (not first viewing the finished file)
- [ ] Real content where possible; placeholders labeled
- [ ] Variations (if asked for) sit side by side in one document
- [ ] Tweaks (if any) have reasonable defaults and persist
- [ ] Brief summary of decisions made under ambiguity is ready

---

## The 10-minute version

If you only have 10 minutes:

1. **Scan for typography** — scale consistent, no fake bolds, smart quotes
2. **Scan for spacing** — values from scale, gaps not margins
3. **Scan for color** — contrast, no pure black/white, one primary
4. **Scan for content** — no lorem, real copy, specific not generic
5. **Scan for states** — hover, focus, error, empty, loading
6. **Scan for hierarchy** — squint, can you tell what's first?
7. **Click everything** — does it work? Does state persist?
8. **Resize the window** — does it survive mobile and ultra-wide?
9. **Tab through** — keyboard nav works, focus visible?
10. **Open devtools console** — clean?

If all ten pass, ship it.

---

## After delivery

When the design is in the reviewer's hands:

- Don't oversell. Let the work speak.
- Surface what you decided under ambiguity, so the reviewer can override.
- List known caveats (placeholder content, untested cases, deferred polish).
- Suggest next steps without committing to them.
- Be ready to iterate. The first delivery is rarely final.

---

*See also: every chapter. This checklist is a summary; the chapters explain the why.*
