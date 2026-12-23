/**
 * Maestro: Vinci page-legibility.mjs
 * In-page legibility rules for page-check.mjs: short last lines, off-center badge
 * letters, text contrast, form-field edges, faint data marks, and small text.
 *
 * LEGIBILITY_SOURCE runs inside the page-check audit expression and reuses its
 * add, sel, and visible helpers. Contrast is measured only over solid
 * backgrounds. Text over an image, gradient, or overlay is skipped, not passed.
 */

export const LEGIBILITY_SOURCE = String.raw`
  const swatch = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = (color) => {
    swatch.clearRect(0, 0, 1, 1);
    swatch.fillStyle = "rgba(0, 0, 0, 0)";
    swatch.fillStyle = color;
    swatch.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = swatch.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, base) => [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3])).concat(1);
  const luminance = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const size = (value) => parseFloat(value) || 0;
  const shown = (el) => visible(el) && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  // Layers that can sit behind text without being its ancestor
  const layers = [...document.querySelectorAll("body *")].slice(0, 4000).filter((el) => {
    if (/^(?:IMG|VIDEO|CANVAS|PICTURE|IFRAME)$/.test(el.tagName) || el.tagName.toLowerCase() === "svg") return shown(el);
    const cs = getComputedStyle(el);
    if (!/^(?:absolute|fixed)$/.test(cs.position)) return false;
    return (cs.backgroundImage !== "none" || rgba(cs.backgroundColor)[3] > 0) && shown(el);
  }).map((el) => ({ el, rect: el.getBoundingClientRect() }));
  const hasPaintedPseudo = (el) => ["::before", "::after"].some((pseudo) => {
    const ps = getComputedStyle(el, pseudo);
    return ps.content !== "none" && ps.content !== "normal" && ps.position === "absolute" &&
      (ps.backgroundImage !== "none" || rgba(ps.backgroundColor)[3] > 0) && size(ps.width) * size(ps.height) > 400;
  });

  // The solid color behind an element, or null when it cannot be known
  const backdropOf = (start) => {
    const rect = start.getBoundingClientRect();
    if (layers.some(({ el, rect: r }) => !el.contains(start) && !start.contains(el) && overlaps(r, rect))) return null;
    const tints = [];
    for (let el = start; el; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (parseFloat(cs.opacity) < 0.999 || cs.mixBlendMode !== "normal" || cs.filter !== "none") return null;
      if (cs.backgroundImage !== "none" || cs.backgroundClip === "text" || hasPaintedPseudo(el)) return null;
      const color = rgba(cs.backgroundColor);
      if (color[3] > 0) tints.push(color);
      if (color[3] > 0.999) break;
    }
    if (!tints.length || tints[tints.length - 1][3] <= 0.999) tints.push([255, 255, 255, 1]);
    return tints.reduceRight((base, tint) => over(tint, base), tints[tints.length - 1]);
  };

  // Rendered text, grouped by the block that lays it out
  const TEXT_EXEMPT = "script, style, noscript, template, pre, code, textarea, select, option, svg, [aria-hidden='true']";
  const isInline = (el) => /^(?:inline|contents|ruby)/.test(getComputedStyle(el).display);
  const blockOf = (node) => {
    let el = node.parentElement;
    while (el && el !== document.body && isInline(el)) el = el.parentElement;
    return el;
  };
  const blocks = new Map();
  const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = textWalker.nextNode(), count = 0; node && count < 6000; node = textWalker.nextNode()) {
    const parent = node.parentElement;
    // Text waiting for a scroll reveal still wraps, so opacity does not exclude it here
    if (!node.nodeValue.trim() || !parent || parent.closest(TEXT_EXEMPT) || getComputedStyle(parent).visibility === "hidden") continue;
    const block = blockOf(node);
    if (!blocks.has(block)) blocks.set(block, []);
    const frame = block.getBoundingClientRect();
    for (const match of node.nodeValue.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rect = range.getBoundingClientRect();
      // Text parked outside its own block is there for screen readers
      if (rect.width > 1 && rect.height > 1 && overlaps(rect, frame)) blocks.get(block).push({ token: match[0], rect, parent });
      count++;
    }
  }
  const linesOf = (words) => {
    const lines = [];
    for (const word of words) {
      const line = lines[lines.length - 1];
      if (!line || word.rect.top >= line.bottom - word.rect.height * 0.4) lines.push({ bottom: word.rect.bottom, words: [word] });
      else {
        line.words.push(word);
        line.bottom = Math.max(line.bottom, word.rect.bottom);
      }
    }
    return lines;
  };
  // One finding per kind of element, so a repeated row does not flood the report
  const report = (level, rule, hits, describe) => {
    const groups = new Map();
    for (const hit of hits) {
      const key = level + sel(hit.el) + (hit.key || "");
      groups.set(key, [...(groups.get(key) || []), hit]);
    }
    for (const group of groups.values()) {
      const more = group.length > 1 ? " and " + (group.length - 1) + " more like it" : "";
      add(level, rule, sel(group[0].el), describe(group[0]) + more);
    }
  };

  // Short last lines on every wrapped text block, not only headings and paragraphs
  const runts = [];
  for (const [block, words] of blocks) {
    if (words.length < 4 || block.closest("nav")) continue;
    const cs = getComputedStyle(block);
    const measure = block.getBoundingClientRect().width - size(cs.paddingLeft) - size(cs.paddingRight);
    if (measure < 120 || cs.textOverflow === "ellipsis" || size(cs.webkitLineClamp) > 0) continue;
    const lines = linesOf(words);
    const last = lines[lines.length - 1];
    if (lines.length < 2 || last.words.length !== 1) continue;
    const { token, rect } = last.words[0];
    const length = token.replace(/[^\p{L}\p{N}]/gu, "").length;
    const ratio = rect.width / measure;
    if (length > 0 && (length < 12 || ratio < 0.35)) runts.push({ el: block, token, length, ratio, table: Boolean(block.closest("td, th, [role='cell'], [role='gridcell']")) });
  }
  const describeRunt = (r) => 'Single-word short terminal line "' + r.token + '" (' + r.length + " chars, " + Math.round(r.ratio * 100) + "% measure)";
  report("FAIL", "terminal-runt", runts.filter((r) => !r.table), describeRunt);
  report("WARN", "terminal-runt", runts.filter((r) => r.table), describeRunt);

  // Letters and numbers in small badges: the drawn glyph, not its line box, must sit in the middle
  const badgeOf = (label) => {
    for (let el = label, step = 0; el && step < 3; el = el.parentElement, step++) {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.height > 72 || r.width > 72 || (el.textContent || "").trim().length > 3) return null;
      if (rgba(cs.backgroundColor)[3] > 0.1 || (size(cs.borderTopWidth) > 0 && rgba(cs.borderTopColor)[3] > 0.1)) return r.height >= 16 && r.height <= size(getComputedStyle(label).fontSize) * 2.6 ? el : null;
    }
    return null;
  };
  const offCenter = [];
  for (const { token, rect, parent } of [...blocks.values()].flat()) {
    if (!/^[\p{Lu}\p{N}]{1,3}$/u.test(token) || parent.textContent.trim() !== token) continue;
    const badge = parent.closest("[role='img']") ? null : badgeOf(parent); // chart bars hold their label at one end
    if (!badge) continue;
    const cs = getComputedStyle(parent);
    swatch.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    const ink = swatch.measureText(token);
    const baseline = rect.top + (rect.height - ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2 + ink.fontBoundingBoxAscent;
    const box = badge.getBoundingClientRect();
    const shift = baseline + (ink.actualBoundingBoxDescent - ink.actualBoundingBoxAscent) / 2 - (box.top + box.height / 2);
    if (Math.abs(shift) >= 1.5 && Math.abs(shift) >= box.height * 0.05) offCenter.push({ el: badge, shift, token });
  }
  report("WARN", "off-center-glyph", offCenter, (g) => '"' + g.token + '" sits ' + Math.abs(g.shift).toFixed(1) + "px too " + (g.shift < 0 ? "high" : "low") + " in its badge; trim the line box (text-box: trim-both cap alphabetic) or correct it with padding");

  // Text contrast over solid backgrounds
  const isDisabled = (el) => Boolean(el.closest(":disabled, [aria-disabled='true'], [inert]"));
  const textEls = new Set([...blocks.values()].flat().map((word) => word.parent));
  const faintText = [];
  for (const el of textEls) {
    if (isDisabled(el)) continue;
    const base = backdropOf(el);
    if (!base) continue;
    const cs = getComputedStyle(el);
    const ink = over(rgba(cs.webkitTextFillColor || cs.color), base);
    const px = size(cs.fontSize);
    const required = px >= 24 || (px >= 18.66 && size(cs.fontWeight) >= 700) ? 3 : 4.5;
    const ratio = contrast(ink, base);
    if (ratio < required - 0.02) faintText.push({ el, ratio, required, pair: hex(ink) + " on " + hex(base), key: hex(ink) + hex(base) });
  }
  // Almost no contrast usually means a color still animating, so it asks for a look
  report("WARN", "text-contrast", faintText.filter((t) => t.ratio < 1.1), (t) => "Text " + t.pair + " is all but invisible; look at the settled page");
  report("FAIL", "text-contrast", faintText.filter((t) => t.ratio >= 1.1), (t) => "Text " + t.pair + " is " + t.ratio.toFixed(2) + ":1 (needs " + t.required + ":1)");

  // Form-field edges: a border, fill, or ring must stand out from the page by 3:1
  const edgeRatio = (el) => {
    const outside = el.parentElement && backdropOf(el.parentElement);
    const cs = getComputedStyle(el);
    if (!outside || cs.backgroundImage !== "none" || parseFloat(cs.opacity) < 0.999) return null;
    const inside = over(rgba(cs.backgroundColor), outside);
    const ratios = [contrast(inside, outside)];
    const edge = (color) => ratios.push(contrast(over(color, outside), outside), contrast(over(color, inside), inside));
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      if (size(cs["border" + side + "Width"]) > 0 && cs["border" + side + "Style"] !== "none") edge(rgba(cs["border" + side + "Color"]));
    }
    if (cs.outlineStyle !== "none" && size(cs.outlineWidth) > 0) edge(rgba(cs.outlineColor));
    for (const ring of cs.boxShadow.matchAll(/((?:rgb|rgba|color|oklch|oklab|lab|lch)\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px (-?[\d.]+)px/g)) {
      if (size(ring[4]) <= 1 && Math.abs(size(ring[2])) + Math.abs(size(ring[3])) + size(ring[5]) >= 1) edge(rgba(ring[1]));
    }
    return Math.max(...ratios);
  };
  const FIELDS = "textarea, select, input:not([type='hidden'], [type='checkbox'], [type='radio'], [type='range'], [type='file'], [type='color'], [type='button'], [type='submit'], [type='reset'], [type='image'])";
  const faintFields = [];
  for (const field of document.querySelectorAll(FIELDS)) {
    if (!shown(field) || isDisabled(field)) continue;
    let best = edgeRatio(field);
    const height = field.getBoundingClientRect().height;
    // A field without its own edge can borrow one from a tight wrapper, such as a search box with an icon
    for (let el = field.parentElement, step = 0; best !== null && best < 3 && el && step < 3; el = el.parentElement, step++) {
      if (el.getBoundingClientRect().height > height * 1.8 || /^(?:FORM|SECTION|MAIN|BODY)$/.test(el.tagName)) break;
      const wrapper = edgeRatio(el);
      best = wrapper === null ? null : Math.max(best, wrapper);
    }
    if (best !== null && best < 2.98) faintFields.push({ el: field, best, key: best.toFixed(1) });
  }
  report("WARN", "field-contrast", faintFields.filter((f) => f.best < 1.1), () => "Field has no visible edge; confirm people can tell where to type");
  report("FAIL", "field-contrast", faintFields.filter((f) => f.best >= 1.1), (f) => "Field edge is " + f.best.toFixed(2) + ":1 against its surroundings (needs 3:1)");

  // Data marks: solid leaf shapes in charts, waffles, and diagrams
  const GRAPHICS = "svg, figure, [role='img'], [data-visual]";
  const markColor = (el, base) => {
    const cs = getComputedStyle(el);
    if (!(el instanceof SVGElement)) {
      if (cs.backgroundImage !== "none") return null;
      const edges = ["Top", "Left"].filter((s) => size(cs["border" + s + "Width"]) > 0 && cs["border" + s + "Style"] !== "none").map((s) => rgba(cs["border" + s + "Color"]));
      if (cs.boxShadow !== "none") return null;
      return [rgba(cs.backgroundColor), ...edges].map((c) => over(c, base));
    }
    if (/url\(/.test(cs.fill + cs.stroke)) return null;
    const paint = (color, opacity) => { const c = rgba(color); return over([c[0], c[1], c[2], c[3] * parseFloat(opacity)], base); };
    const paints = [];
    if (cs.fill !== "none") paints.push(paint(cs.fill, cs.fillOpacity));
    if (cs.stroke !== "none" && size(cs.strokeWidth) > 0) paints.push(paint(cs.stroke, cs.strokeOpacity));
    return paints.length ? paints : null;
  };
  const markGroups = new Map();
  for (const graphic of [...document.querySelectorAll(GRAPHICS)].slice(0, 200)) {
    const frame = graphic.getBoundingClientRect();
    if (!shown(graphic) || frame.width < 64 || frame.height < 24 || graphic.parentElement.closest(GRAPHICS)) continue;
    const base = backdropOf(graphic);
    if (!base) continue;
    const marks = [...graphic.querySelectorAll("*")].slice(0, 600).filter((el) => {
      if (el.children.length || (el.textContent || "").trim() || el.closest("defs, clipPath, mask, pattern, symbol, marker")) return false;
      if (el instanceof SVGElement && !/^(?:rect|circle|ellipse|path|polygon)$/.test(el.tagName)) return false;
      const r = el.getBoundingClientRect();
      return Math.min(r.width, r.height) >= 6 && r.width * r.height < frame.width * frame.height * 0.3 && shown(el);
    }).map((el) => ({ el, rect: el.getBoundingClientRect() }));
    const holds = (outer, inner) => outer !== inner && outer.left <= inner.left + 1 && outer.right >= inner.right - 1 && outer.top <= inner.top + 1 && outer.bottom >= inner.bottom - 1;
    for (const { el, rect } of marks) {
      // Shapes that sit on another shape, or that frame one, need a human eye
      if (marks.some((other) => holds(other.rect, rect) || holds(rect, other.rect))) continue;
      let parent = el.parentElement;
      let tinted = false;
      for (; parent && parent !== graphic; parent = parent.parentElement) {
        const ps = getComputedStyle(parent);
        if (parseFloat(ps.opacity) < 0.999 || (!(parent instanceof SVGElement) && (ps.backgroundImage !== "none" || rgba(ps.backgroundColor)[3] > 0))) tinted = true;
      }
      if (tinted || parseFloat(getComputedStyle(el).opacity) < 0.999) continue;
      const colors = markColor(el, base);
      if (!colors) continue;
      const best = Math.max(...colors.map((c) => contrast(c, base)));
      if (best >= 2.98 || best < 1.02) continue;
      const key = sel(graphic) + hex(colors[0]);
      const group = markGroups.get(key) || { graphic, best, color: hex(colors[0]), count: 0 };
      markGroups.set(key, { ...group, count: group.count + 1 });
    }
  }
  for (const { graphic, best, color, count } of markGroups.values()) {
    if (count >= 2) add("WARN", "faint-marks", sel(graphic), count + " marks in " + color + " are " + best.toFixed(2) + ":1 against the background; if they carry data, darken them or outline them to 3:1");
  }

  // Small text: the share of words people have to read below 14px
  const allWords = [...blocks.entries()].flatMap(([block, words]) => words.map((word) => ({ block, px: size(getComputedStyle(word.parent).fontSize) })));
  const smallWords = allWords.filter((word) => word.px < 13.9);
  const tinyBlocks = [...new Set(allWords.filter((word) => word.px < 11.9).map((word) => word.block))];
  if (allWords.length >= 40 && smallWords.length / allWords.length > 0.25) {
    add("WARN", "small-text", "document", Math.round((100 * smallWords.length) / allWords.length) + "% of words are set below 14px; raise supporting text to 14px or more, and keep smaller sizes for axis ticks and brief metadata");
  }
  if (tinyBlocks.length > 0) {
    add("WARN", "tiny-text", "document", tinyBlocks.length + " text block(s) are set below 12px (" + tinyBlocks.slice(0, 4).map(sel).join(", ") + ")");
  }
  const tinySvgText = [...document.querySelectorAll("svg text")].filter((el) => {
    const matrix = el.getScreenCTM && el.getScreenCTM();
    return shown(el) && matrix && size(getComputedStyle(el).fontSize) * Math.hypot(matrix.a, matrix.b) < 10.9;
  });
  if (tinySvgText.length > 0) {
    add("WARN", "tiny-chart-text", "svg text", tinySvgText.length + " chart label(s) render below 11px at this width; redraw the chart for the width instead of scaling it down");
  }
`;
