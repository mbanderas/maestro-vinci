# 21 — Real-Time 3D & Shaders

Use this chapter only when spatial depth, live camera choreography, interactive object inspection, or physically plausible surface shaders genuinely clarify the brief. A strong still composition, editorial photography, or registered 2D art ([Chapter 20](./20-living-illustrated-scenery.md)) beats gratuitous WebGL on speed, accessibility, and clarity. Never disguise a pre-rendered video as a live 3D engine, and never add a floating 3D ornament just to look impressive.

---

## 1. Choose the right topology before coding

When real-time 3D is justified, decide the architecture before writing geometry or shaders:

- **Single hero specimen:** one interactive object or instrument shelf with restrained orbit or pointer response and no scroll journey.
- **Persistent scroll world:** one continuous WebGL renderer and scene graph driven deterministically by native document scroll through authored camera chapters. Choose deliberately among **continuous geography** (shared navigable space), **connected sets** (rooms or stages joined by thresholds, fog, or darkness for easier streaming), or **layered reveal** (same place transformed across time, scale, or state).
- **2.5D shader surface:** a flat painted or photographic plate enhanced with registered depth, normal, and roughness maps or backdrop refraction rather than full scene modeling (see [Chapter 20](./20-living-illustrated-scenery.md)).

Do not instantiate a separate WebGL renderer per section or rebuild the world at scroll seams.

---

## 2. Write a world bible and scene ledger

Before writing render loops, record one compact contract so every material, light, and chapter belongs to the same world:

- **Visual grammar:** scale and unit convention, silhouette stylization level, palette and per-chapter accent progression, material roughness/wear families, light hierarchy (key, fill, rim, practicals, emissives), fog/atmosphere policy, and DOM safe zones.
- **Data-driven scene ledger (typically 4 to 8 chapters):** store chapter parameters in data rather than scattering scroll thresholds across CSS and imperative callbacks. For each chapter record:
  - `id`, `scrollWeight`, and semantic DOM beat;
  - `camera`: desktop `position`, `target`, and `fov`, plus explicit `mobile` overrides (phone viewports usually need wider FOV and pulled-back distance so subjects stay framed outside copy);
  - `world`: lighting ratios, fog density, color grade, and active atmospheric intensity;
  - `focus` landmarks, raycast `interactions`, and `assets` dependencies for streaming and culling.

Reject any chapter that only swaps headline copy without changing spatial framing, lighting, or state.

---

## 3. Separate the scene graph from semantic DOM

Keep the real-time canvas and accessible document structure cleanly decoupled:

```text
WebGL canvas (one persistent renderer)
  worldRoot
    environment      sky, terrain, distant horizon
    architecture     persistent landmarks and paths
    chapterSets      local props grouped for visibility culling
    interactives     raycast targets and animation state
    atmosphere       fog volumes, light shafts, weather

DOM layer above canvas
  semantic chapters  real headings, copy, links, fallback order
  fixed chrome       progress, chapter nav, mute/motion/orbit controls
```

- Keep all primary copy, links, and controls as real accessible DOM nodes with verifiable contrast over the brightest and darkest frames of the scene.
- Ensure native document scroll drives one normalized, reversible progress value so scrubbing forward, backward, or jumping via anchor links always lands cleanly.
- If offering interactive orbit inspection alongside a scroll tour, provide an explicit handoff into Free Orbit and a clear return path so camera drag never traps page scrolling.

---

## 4. Retina resolution, DPR, and EffectComposer discipline

Blurry WebGL canvases and accidental 4x GPU over-allocation are two of the most common engineering bugs in Three.js sites. Keep logical CSS pixels and physical drawing-buffer pixels strictly separated:

```js
function resize3D(width, height, ratio = Math.min(window.devicePixelRatio || 1, 2)) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return;
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height, false); // CSS owns displayed layout size
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (composer) {
    composer.setPixelRatio(ratio);
    composer.setSize(width, height); // logical CSS pixels; do not pre-multiply by ratio
  }
  resizeCustomTargets(renderer.domElement.width, renderer.domElement.height);
}
```

- **Observe the container with `ResizeObserver`:** coalesce updates, skip zero-sized hidden views, and re-check DPR on zoom or display switches.
- **Avoid double-multiplying composer targets:** both `WebGLRenderer` and `EffectComposer` apply their own pixel ratio. Passing physical buffer dimensions into a composer whose pixel ratio is already `2` allocates 4x pixels on each axis.
- **Normalize pointer coordinates in CSS space:** compute raycast NDC from `canvas.getBoundingClientRect()` (`(clientX - rect.left) / rect.width`), not from physical drawing-buffer width/height.
- **Prioritize crispness over heavy post-processing:** if frame time climbs, step down optional bloom/AO pass resolution or sample counts before degrading the main view's sharpness. Check texture resolution, shadow-map bias, and mesh silhouette independently; raising DPR cannot sharpen a blurry texture.

---

## 5. Tactile shader and optical craft

When a brief calls for physical optical effects rather than standard PBR meshes:

- **Scene-aware glass refraction:** Render the live backdrop once to a shared render target aligned to viewport and scroll offset. Evaluate a rounded-box signed distance field in CSS-pixel space with derivative-based edge antialiasing. Keep the interior face nearly flat so text and details stay crisp, reserving high surface curvature for the rounded rim shoulder. Compute Snell refraction (`refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.46)`) to offset backdrop UV samples, blend grazing-angle rim reflections, and test readability against both bright and dark backdrops. Under reduced motion or DOM-only fallback, provide a clean translucent treatment with verified contrast.
- **Surface-faithful particle dissolve:** When a pointer brushes particles off a 3D hero sculpture, keep the original mesh as the raycast picking surface and transform hits into particle-home space. Sample particle homes weighted by **triangle area** (cumulative area table plus barycentric coordinates `u = sqrt(random())`) so density stays uniform across large and small faces, preserving interpolated normals and UVs so the dissolving cloud still reads as the object's silhouette and settles back cleanly on exit.

---

## 6. Performance budget, offscreen gating, and disposal

Real-time 3D must never stall initial paint, drain batteries offscreen, or leak GPU memory across route changes:

- **Cap live contexts and initial bytes:** Stay within 4 visible WebGL/canvas contexts per page (ideally 1 persistent canvas). Never block first paint behind a `000 -> 100` preloader; render a crisp semantic hero and poster or progressive frame immediately while streaming secondary assets.
- **Zero offscreen render loops:** Gate every `requestAnimationFrame` loop with `IntersectionObserver` and `document.visibilitychange`. Cancel frames when the canvas scrolls out of view or the tab backgrounds, resume cleanly on re-entry, and clamp frame delta-time (`dt`) on resume so physics or camera springs never jump.
- **Strict unmount disposal:** Guard async model/texture loaders with an `isDisposed` flag so assets resolving after unmount are disposed immediately. On teardown, cancel RAF, disconnect observers, remove window/pointer listeners with matching references, kill GSAP uniform tweens, and call `.dispose()` on geometries, materials, textures, render targets, and the renderer.
- **Reduced motion and fallback:** Under `prefers-reduced-motion: reduce`, hold a sharp, well-lit still frame (do not lower rendering sharpness when disabling motion). When WebGL context creation fails or is lost (`webglcontextlost`), degrade cleanly to a static high-resolution plate with intact copy and controls.

---

## 7. Verify the shipped 3D experience

Test in a real browser across desktop (`1440px`+) and phone (`390px`), `1x` and `2x` DPR, and reduced motion:

- Confirm `canvas.width` / `canvas.height` match CSS dimensions times effective DPR, and raycast hit targets align precisely with visual controls.
- Capture start, mid-chapter, interactive hover/orbit, mobile framing, and reverse-scroll frames; allow settle time (`3-5s` in software headless capture) before screenshotting so models, fonts, and textures finish decoding.
- Verify offscreen canvases stop ticking (`offscreenRunningCount: 0` / inactive RAF) and navigating away and back returns memory and canvas counts to baseline.
- Test WebGL refusal or software fallback explicitly so the page never shows an empty black rectangle.

*See also: [09 — Motion & Animation](./09-motion-and-animation.md) for offscreen motion budgets, [20 — Living Illustrated Scenery](./20-living-illustrated-scenery.md) for 2.5D layered art, and [Visual validation](../../visual-validation.md) for inspection loops.*
