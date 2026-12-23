# 09 — Motion & Animation

Motion is the rarest thing to get right and the most common to overdo. Done well, animation explains state change and reinforces hierarchy. Done badly, it slows the interface, distracts the eye, and signals "more polish needed."

This chapter covers easing, choreography, restraint, and the kinds of motion that actually work.

---

## What motion is for

Motion has three legitimate jobs:

1. **Explaining state change.** Something opened. Something selected. Something arrived.
2. **Establishing spatial relationships.** This came from there. This goes there.
3. **Providing feedback.** Your tap registered. Your form submitted.

Motion is *not* for:

- Decoration
- "Polish"
- Demonstrating that the page loaded
- Making static content feel alive
- Buying time during slow loads (use real loading patterns)

When you reach for an animation, ask: *what state change am I explaining?* If you can't answer, don't animate.

### Gate motion by interaction frequency

Even purposeful motion becomes friction when repeated constantly:

| Frequency | Decision |
|---|---|
| **100+ times/day or keyboard-initiated** (shortcuts, command palette, list nav) | **Never animate.** Instant state change feels fastest. |
| **Tens of times/day** (hover shifts, frequent toggles) | Cut or keep ultra-brief (100-160ms). |
| **Occasional** (dropdowns, modals, drawers, toasts) | Standard responsive motion (under 300ms; drawers/modals/toasts up to 400-500ms). |
| **Rare / first-time** (onboarding, milestones) | Eligible for subtle delight. |

---

## Easing — the foundation

Easing is the most under-considered aspect of motion. The defaults (`linear`, `ease`) are almost always wrong.

### Easing functions

| Curve | When to use |
|---|---|
| `linear` | Almost never. Indicates "no acceleration" — useful only for continuous motion like a loading spinner or progress bar. |
| `ease-out` | **Default for entering AND exiting UI.** Starts fast and settles, so opening and closing both respond the instant the user acts. |
| `ease-in-out` | For motion that stays on screen — repositioning, morphing, resizing. |
| `cubic-bezier(0.23, 1, 0.32, 1)` | Strong custom ease-out for responsive UI controls (popovers, dropdowns, buttons). |
| `cubic-bezier(0.32, 0.72, 0, 1)` | Smooth sheet/drawer curve (fast takeoff, calm settle). |
| `cubic-bezier(0.77, 0, 0.175, 1)` | Strong custom ease-in-out for on-screen movement. |
| `cubic-bezier(0.34, 1.56, 0.64, 1)` | Slight overshoot — use sparingly for playful arrivals. |
| Spring physics | For gestures, drag momentum, and interruptible controls that preserve velocity. |

Avoid `ease-in` on interactive UI exits and dropdowns: starting slow delays initial movement at the exact moment the user clicks, making the interface feel sluggish.

A reliable default stack:

```css
:root {
  --ease-out:    cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Enter vs. exit timing

**Both entering and exiting controls should react immediately with `ease-out`.** Keep exits equal to or slightly faster than entries so dismissing never feels sticky.

Rough defaults:
- Enter: 150-250ms with `ease-out`
- Exit: 125-200ms with `ease-out`

---

## Duration

Most motion is too slow. Defaults:

- **Micro-interactions** (hover, focus, button press): 100-150ms
- **State changes** (toggle on, accordion open): 200-300ms
- **Large transitions** (page change, modal open): 300-500ms
- **Storytelling motion** (onboarding sequences, hero animations): 500-1500ms

Anything longer than 500ms in a UI better be carrying narrative weight. The user is waiting for it.

For **scrubbed** motion (driven by scroll, drag, time), there's no duration — it's tied to input. But the easing curve still matters.

---

## What to animate

Animate the **smallest possible thing** that conveys the change.

When something enters:
- ✅ Opacity + small translateY (8–16px)
- ✅ Opacity + small scale (`0.9`–`0.95` → `1`)
- ❌ Animating from `scale(0)` (nothing appears out of zero space)
- ❌ Slides from way off-screen
- ❌ Bounces, spins, zooms

When something exits:
- ✅ Fade out, optionally with a tiny translate
- ❌ Slides far away, shrinks to nothing

When something changes state (toggle, selection):
- ✅ Color transition on the affected element
- ✅ Subtle scale or border change
- ❌ Whole-element bounce or shake

The pattern is **small, fast, plausible**. Real-world objects don't bounce when they appear.

---

## Choreography

When multiple elements animate, they should feel related — not like they were each told to animate independently.

### Staggering

A list of items appearing should stagger by a small interval (30–80ms) so the eye can follow the sequence:

```css
.item { animation: enter 300ms var(--ease-out) backwards; }
.item:nth-child(1) { animation-delay: 0ms; }
.item:nth-child(2) { animation-delay: 40ms; }
.item:nth-child(3) { animation-delay: 80ms; }
/* ...etc */
```

A subtle stagger reads as composed. No stagger reads as bulk. Heavy stagger reads as showy.

### Origin and direction

Animated elements should appear *from* somewhere meaningful:

- A dropdown or popover scales from its trigger (`transform-origin` anchored to the trigger, not `center`)
- A modal keeps `transform-origin: center` because it is viewport-anchored, not trigger-anchored
- A new card appears *at* the place it lives, not flying in from off-screen
- For SVG elements, apply transforms on a `<g>` wrapper with `transform-box: fill-box; transform-origin: center`

This spatial coherence is what makes motion feel intentional vs. decorative.

### Cause and effect

Two elements changing should be choreographed:

- The button that's clicked depresses *before* the action's result animates in
- A panel closing finishes *before* the next panel opens (not strictly — they can overlap by 50-100ms for snappiness)
- Loading state appears *before* the request resolves, vanishes *after*

---

## Continuity

Treat motion as purposeful editing: after each change, the user should still know where they are and what happened. This applies with or without animation.

- Across a state change or navigation, what persists stays recognizably the same thing. It holds its position or visibly moves to its new one.
- Selection and focus carry through. Going back returns the user to the place and focus they left.
- Skip the transition when the layout already makes the relationship plain.
- Do not make input wait for a transition. A new action interrupts the old motion and settles on the latest state. Prefer CSS transitions with `@starting-style` (or `data-mounted`) over `@keyframes` for interactive UI so reversals retarget cleanly mid-flight instead of jumping; use springs when gestures need preserved release velocity.
- Set `pointer-events: none` on closing overlays as soon as exit starts so clicks reach the page behind them immediately. Never block input with `isAnimating` guards or `AnimatePresence mode="wait"` when parallel exit/enter works.
- With reduced motion, keep the same relationship clear through position, labels, and focus.

---

## Specific motion patterns

### Hover

```css
.button {
  transition: background-color 150ms var(--ease-out),
              transform 150ms var(--ease-out);
}
.button:hover {
  background-color: var(--color-primary-hover);
  transform: translateY(-1px);
}
```

A 1px lift, a slight color shift. Subtle is the right amount.

### Click / press

A small scale-down (0.97-0.98) on press communicates touch. Optional, but feels good:

```css
.button:active {
  transform: scale(0.97);
}
```

### Focus

Focus ring should appear instantly (no transition delay) but can grow softly. Most important: it must be **visible**.

```css
.input:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  transition: outline-offset 100ms var(--ease-out);
}
```

### Tooltip groups

Delay the first tooltip hover to avoid accidental flashes, then skip both delay and transition (`transition-duration: 0ms`) when moving directly to adjacent tooltips in the same group.

### Crossfade masking

When a state crossfade between two visually distinct labels or icons still feels jarring despite good timing, add a subtle `filter: blur(2px)` during the swap to bridge the seam. Keep any animated `blur()` under `20px` (heavy blur degrades performance, especially in Safari).

### Modal / dialog

Backdrop fades in (200ms). Modal scales from 0.95 to 1 from `transform-origin: center` and fades in (200-250ms ease-out). Reverse on close with `ease-out`, slightly faster (150-200ms), and set `pointer-events: none` on the closing backdrop immediately.

### Toast / notification

Slide in from the edge it lives near (top, bottom-right), fade in. 250ms ease-out. Auto-dismiss after 4-6 seconds with a fade out (200ms).

### Accordion

Animate `height` and `opacity` together, 250-300ms ease-in-out. Use a wrapper with `overflow: hidden`.

### Tab / view change

Cross-fade content cleanly (`~120ms`) with an optional subtle 4-8px directional cue. Never let a tab or sibling-view click trigger a full-page flash or jarring scroll jump.

### Data-visual arrival choreography

When a dashboard, score page, or infographic screen enters, bars, meters, radial dials, radars, and waffle pips can animate in once to make conclusions tangible and satisfying:

- **One-shot, under a second:** Finish the full arrival inside `~0.7-0.9s` (for example, dial draw `~800-920ms`, counter roll `~700-760ms`, radar bloom `~740ms`, bars `~650-700ms` with `~40-55ms` stagger, small pips `~340ms` with `~12ms` stagger).
- **Never loop and never shift layout:** Reserve final geometry upfront; play once per mount/reveal.
- **Instant settled state for reduced motion, print, and PDF:** Every animated chart selector must have a matching `prefers-reduced-motion: reduce` and print/PDF state showing the finished graphic immediately.

### Waiting choreography and real-work indicators

When real asynchronous work is running (such as a multi-step scan or active agent task), make the wait legible and engaging instead of showing a bare static spinner:

- Stream real step completions as they finish, pause briefly, then transition cleanly to the finished result (such as a smooth card reveal).
- Animated activity indicators (such as moving cursors or live badges) may run **only while real backend work is active** and must stop immediately when idle or under `prefers-reduced-motion`. Never fake ongoing activity.

### Theme-art cross-fade

When switching between light and dark themes with paired day/night artwork, cross-fade the two plates (`~400-900ms`) rather than hard-swapping image sources.

### No auto-opening modals

Do not pop modals open automatically on load or timer; let user clicks trigger overlays.

### Page transition

In a SPA, a quick cross-fade (200ms) is enough. Heavy page transitions (slides, scales) get old fast.

### Loading

- **Skeleton screens** for content loads — one skeleton that matches the final layout ([loading patterns](./11-state-and-data.md#loading-and-async-state))
- **Spinners** for indeterminate, brief loads (< 2s)
- **Progress bars** for determinate loads with known duration
- **Optimistic UI** when the action is fast and reversible — show the result immediately, reconcile later

---

## Scroll-driven motion

Scroll-linked animation can be powerful but is overused. Guidelines:

- **Parallax** is rarely worth it. It's distracting more often than it's beautiful.
- **Fade-in on scroll** (elements appearing as they enter the viewport) is fine in moderation. Don't apply to everything.
- **Sticky elements** that pin during scroll then release should pin cleanly without jitter.
- **Reveal sequences** for marketing pages can work — but keep them short, and make sure the page is fully usable without them.

Use `IntersectionObserver` for scroll-triggered fades, not scroll-position listeners. Use CSS `animation-timeline: scroll()` where supported.

---

## Reduce motion

Some users have vestibular conditions or motion sensitivity. Respect the OS preference:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

A more nuanced approach: keep functional transitions (color changes, focus rings) but disable non-essential motion (parallax, decorative animations, page transitions).

```css
@media (prefers-reduced-motion: reduce) {
  .parallax, .scroll-fade, .stagger-children {
    animation: none;
    transform: none;
  }
}
```

---

## Performance

Motion that drops frames feels broken. Key rules:

1. **Animate `transform` and `opacity`** when possible. These are compositor-only properties and don't trigger layout or paint.
2. **Never write `transition: all`.** List exact properties (`transition: transform 160ms var(--ease-out), opacity 160ms var(--ease-out)`).
3. **Avoid animating** `width`, `height`, `top`, `left`, `margin`, `padding`, `box-shadow`, or large `filter` blurs. They trigger expensive layout or paint work.
4. **Do not animate inherited CSS variables on a parent container** during drag or scroll (updating `--offset` on a wrapper forces style recalculation across every child). Mutate `element.style.transform` directly instead.
5. **Know main-thread caveats under load:** CSS animations on `transform`/`opacity` stay on the compositor even while the page loads scripts. In `motion` (Framer Motion) versions before `14.2`, shorthand props (`x`, `y`, `scale`) run on the main thread; upgrade to `14.2+` or animate a full `transform` string. Layout animations (`layout`, `layoutId`) always run on the main thread.
6. **Add `will-change: transform` only when you observe a 1px shift** at animation start; do not sprinkle it preemptively on every element.

### Offscreen pausing and long-session leak hardening

Motion that stays running outside the viewport burns CPU/GPU silently and slows long sessions. Aim for `offscreenRunningCount: 0`:

- **Pause offscreen CSS motion:** Use an `IntersectionObserver` to toggle an offscreen class (such as `is-offscreen`) on sections, cards, and ticker tracks, pausing loops (`animation-play-state: paused`) on animated descendants, marquees, and skeleton `::before` / `::after` glimmers when outside the viewport, and resuming cleanly on re-entry.
- **Gate canvas, WebGL, and physics loops:** Cancel `requestAnimationFrame` when a canvas leaves view or the tab hides (`document.visibilitychange`), resume on re-entry, and clamp frame delta-time (`dt`) after visibility pauses so delayed ticks never cause giant simulation jumps.
- **Clean up every long-lived handle on unmount:** Clear timeouts/intervals, cancel RAF before unmount or loop restart, disconnect `IntersectionObserver`/`ResizeObserver`/`MutationObserver`, remove `window`/`document` listeners with the exact handler reference, kill GSAP tweens/timelines (including shader-uniform targets), pause detached media, guard async loaders with an `isDisposed` flag, and call `.dispose()` on Three.js/WebGL geometries, materials, textures, render targets, and renderers.

For an accordion or expanding element, animate `transform: scaleY()` and counter-scale children, or use the `height: auto` workaround with FLIP techniques, rather than animating raw `height`.

For shadows that grow on hover, layer two shadows and animate opacity between them, rather than animating shadow blur radius.

---

## Tools and libraries

For CSS-only motion, the techniques above are usually enough.

For richer prototypes:

- **Framer Motion** (React) — declarative, reliable, great defaults
- **Motion One** — smaller, framework-agnostic
- **GSAP** — the workhorse for complex timelines
- **Popmotion / spring-based libs** — for physics-based feel
- **Lottie** — for designer-authored complex animations

For interactive prototypes, simple React state + CSS transitions usually beats reaching for an animation library. Reserve libraries for genuinely complex motion.

---

## A motion debugging checklist

When animation feels off:

- Is the easing responsive? (`ease-out` for UI entries and exits, `ease-in-out` for on-screen movement, no sluggish `ease-in` exits)
- Is this action too frequent or keyboard-initiated to animate at all?
- Can it be interrupted at 30% and 70% without jumping, restarting, or blocking clicks?
- Is the duration appropriate? (UI under 300ms; drawers/modals/toasts up to 400-500ms)
- Is the motion small enough? (No `scale(0)` starts, no `transition: all`)
- Is the element animating *the right property*? (Transform/opacity, not layout)
- Is multi-element motion choreographed, or independent?
- Does the motion explain a real state change, or is it decoration?
- Does it respect `prefers-reduced-motion`?
- Does it hold up after watching it 20 times in a row, or get annoying?

---

*See also: [10 — Interactive Prototypes](./10-interactive-prototypes.md) for prototype-level motion, [16 — Accessibility](./16-accessibility.md) for reduced motion*
