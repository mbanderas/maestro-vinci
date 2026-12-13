# Motion Choreography Patterns

Derived from observed live browser captures across real human-crafted websites, creative studios, interactive platforms, and data-rich products. Use alongside [fingerprint.json](fingerprint.json) and [09 — Motion & Animation](../craft/doctrine/09-motion-and-animation.md).

Never copy another brand's exact animation, asset, or interactive scene. Transfer only the underlying choreography mechanism, trigger discipline, and accessibility contract.

## 1. Viewport-locked horizontal filmstrip with hairline scrubber

- **Observed in:** `rauno.me`
- **Mechanism:** Vertical scroll drives horizontal card progression across a single viewport while a minimalist hairline tick bar signals position without heavy UI chrome.
- **Timing and feel:** Direct scroll-linked or damped spring settling; cards bleed off-edge to signal continuation.
- **Reduced motion and mobile:** Collapse to a clean vertical or touch-swipeable stack with zero forced horizontal hijack.
- **Best for:** Interaction-design portfolios, visual archives, lookbooks, and editorial galleries.

## 2. Sticky chapter narrative with hardware or product proof

- **Observed in:** `apple.com/macbook-air/`
- **Mechanism:** A slim sticky chapter header (`Overview | Specs | Compare | Action`) stays anchored while monumental product photography and short muted video beats alternate between atmospheric ground and crisp white explanation sections.
- **Timing and feel:** Measured reveal beats tied to section entry; zero frantic hover jitter on product plates.
- **Reduced motion and mobile:** Show crisp static hero stills and stacked chapter specs with immediate visibility on first paint.
- **Best for:** Physical hardware launches, automotive, industrial goods, and flagship product storytelling.

## 3. State-machine multi-device spotlight

- **Observed in:** `rive.app`
- **Mechanism:** One hero stage frames live interactive artboards synchronized with a numbered caption switcher (`01 / N`) so visitors see real interactive behavior before scrolling.
- **Timing and feel:** Snappy `200-300ms` ease-out transitions between active demos; pause or freeze off-screen canvases to stay inside the 4-context WebGL/canvas budget.
- **Reduced motion and mobile:** Show the lead static frame with instant tab switching and zero autoplay loops.
- **Best for:** Motion tools, mobile apps, game studios, and interactive software.

## 4. Accordion-driven live UI walkthrough

- **Observed in:** `mercury.com`
- **Mechanism:** A clean hairline list of capabilities drives a single adjacent live product frame (such as an account ledger or workflow card) with subtle animated pointer cues demonstrating real product behavior.
- **Timing and feel:** Cross-fade active UI states in `150-250ms` `ease-out`; interrupt immediately when the user clicks another row.
- **Reduced motion and mobile:** Render instant state swaps on selection or stack each key screen directly beneath its heading.
- **Best for:** Fintech, B2B SaaS, operational software, and multi-module workflows.

## 5. Interactive canvas preview with category switcher

- **Observed in:** `chroniclehq.com`, `figma.com`
- **Mechanism:** Expose a live, tactile miniature of the actual workspace (slide deck, design canvas, or notebook) directly in the hero, paired with plain category tabs (`Sales proposal | Pitch deck | ...`) and subtle multi-cursor presence.
- **Timing and feel:** Fast `180-250ms` `ease-out` tab switches; reserve fixed stage dimensions so switching examples causes zero layout shift.
- **Reduced motion and mobile:** Freeze collaborative cursors and present static high-clarity frames per tab.
- **Best for:** Creative tools, presentation software, collaborative docs, and data notebooks.

## 6. Ambient atmospheric hero media with explicit pause control

- **Observed in:** `acehotel.com`, `figma.com`
- **Mechanism:** Full-bleed environmental video or subtle motion cards establish mood behind crisp editorial navigation, always paired with a visible, keyboard-reachable pause/play button.
- **Timing and feel:** Slow, calm environmental cadence with zero sudden cuts; compressed `<video autoplay muted loop playsinline>` over GIF.
- **Reduced motion and mobile:** Render the poster frame by default under `prefers-reduced-motion: reduce` and avoid heavy video payloads on constrained mobile connections.
- **Best for:** Hospitality, travel, culture, architecture, and editorial brands.

## 7. Orbital spatial curation field

- **Observed in:** `cosmos.so`
- **Mechanism:** Peripheral rotated imagery orbits softly around a calm central headline and search input, cycling curated themes (`lamps`, `outfits`) to demonstrate breadth without grid fatigue.
- **Timing and feel:** Gentle drift kept strictly outside the central reading and interaction safe zone so inputs never move or lose focus.
- **Reduced motion and mobile:** Hold peripheral cards still and reduce visual density around the mobile search input.
- **Best for:** Visual search, discovery platforms, fashion/object curation, and creative marketplaces.

## 8. One-shot data-visual arrival choreography

- **Observed in:** `plausible.io/plausible.io`, `observablehq.com`, and visual-first dashboard doctrine
- **Mechanism:** On initial reveal, score dials draw, bars grow with tight staggers (`40-55ms`), radars bloom, and unit pips wake once within `~0.7-0.9s`, then stay rock-steady while the user reads or filters.
- **Timing and feel:** Strong `ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)` or `cubic-bezier(0.23, 1, 0.32, 1)`), zero looping, zero CLS.
- **Reduced motion and print/PDF:** Render the final settled chart geometry immediately with no opacity-0 lock.
- **Best for:** Dashboards, score pages, analytics workspaces, and executive reports.

## 9. Matched day/night theme-art cross-fade

- **Observed in:** Illustrated flagship and dual-theme product systems
- **Mechanism:** Pair composition-matched day and night artwork (same camera angle and framing, lighting changed only) and cross-fade between them over `400-900ms` when the user toggles theme.
- **Timing and feel:** Smooth opacity blend only; text and structural UI update cleanly without whole-page flicker.
- **Reduced motion and mobile:** Swap cleanly in `0ms` while keeping day/night contrast and unobstructed focal framing intact.
- **Best for:** Editorial products, consumer apps, and illustrated dashboards supporting both light and dark modes.

## 10. Persistent-world 3D chapters & layered-art scroll handoffs

- **Mechanism:** Either one persistent WebGL world driven by a data-defined chapter ledger (camera, FOV, mobile framing override, fog, lighting) or registered 2D cutout layers whose transforms, brush-pass reveals, or 2.5D relighting respond deterministically to normalized scroll or pointer position.
- **Timing and feel:** Purely progress-derived seeking (reversible in both directions, zero scroll-event spawning); stop one-shot reveal masks once settled and cancel off-screen `requestAnimationFrame` loops immediately.
- **Reduced motion and mobile:** Hold a crisp static composition at native sharpness with accessible controls and explicit mobile framing; never disguise pre-rendered video as live 3D.
- **Best for:** Flagship product showcases, spatial storytelling, architectural tours, and bespoke art-directed brand sites (see `craft/doctrine/20-living-illustrated-scenery.md` and `21-realtime-3d-and-shaders.md`).

## 11. Anti-patterns confirmed in live captures (avoid)

- **Blocking splash preloaders (`000 -> 100`):** Observed stalling first paint past 4.5s under software rendering on heavy studio sites (`lusion.co`, `obys.agency`, `locomotive.ca`). Commercial and product sites must ship a coherent, readable frame at first paint.
- **Mid-blur hero intros:** Starting the hero headline blurred or invisible until JS runs makes slow or first-paint views look broken (`ouraring.com`, `pitch.com`).
- **Unthrottled WebGL spectacle:** Multiple heavy canvases timed out software capture (`basement.studio`) and drain mobile batteries. Cap live WebGL contexts at 4, mount on view, destroy off-screen, and ship static fallbacks.
- **AI-prompted motion templates:** Never adopt generic floating 3D islands, glassmorphic neon cards, or decorative particle fields as a substitute for brief-derived interaction choreography.
