#!/usr/bin/env node
/**
 * Maestro: Vinci page-check.mjs
 * Zero-dependency, layout-agnostic headless Chromium visual, accessibility,
 * terminal-runt, contrast, throttled-CLS, and engineering checker over CDP.
 *
 * Never imposes a palette, layout, or house style. FAIL is reserved for objective
 * rendering, geometry, accessibility, and performance defects. WARN also flags
 * common template tells (eyebrows, accent stripes, text walls), off-center badge
 * glyphs, faint chart marks, and small text for review.
 *
 * Usage:
 *   node skills/vinci/scripts/page-check.mjs <file.html | http://localhost:...>
 *     [--root <dir>] [--widths 1440,1024,390] [--shots <dir>]
 *     [--waivers <json>] [--no-cls] [--no-stress] [--json]
 *
 * Requires Node 22+ (global WebSocket & fetch) and local Chrome/Edge/Chromium.
 * Exit codes: 0 = clean/WARN only, 1 = FAIL findings, 2 = setup/runtime error.
 */

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import http from "node:http";
import net from "node:net";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { LEGIBILITY_SOURCE } from "./page-legibility.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ico": "image/x-icon",
};

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p)) ?? null;
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolveOpen, rejectOpen) => {
      this.ws.addEventListener("open", resolveOpen, { once: true });
      this.ws.addEventListener("error", rejectOpen, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve: res, reject: rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params, msg.sessionId);
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
    return () => {
      const arr = this.listeners.get(method);
      if (!arr) return;
      const idx = arr.indexOf(fn);
      if (idx >= 0) arr.splice(idx, 1);
    };
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
    return new Promise((res, rej) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          rej(new Error(`CDP timeout: ${method}`));
        }
      }, 20000);
      this.pending.set(id, {
        resolve: (v) => { clearTimeout(timer); res(v); },
        reject: (e) => { clearTimeout(timer); rej(e); },
      });
      this.ws.send(JSON.stringify(payload));
    });
  }
  close() {
    try { this.ws?.close(); } catch {}
  }
}

async function startStaticServer(targetFile, rootDir) {
  const root = resolve(rootDir || dirname(targetFile));
  const rel = resolve(targetFile).slice(root.length).replaceAll("\\", "/").replace(/^\/?/, "/");
  const server = http.createServer(async (req, res) => {
    try {
      let pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      if (pathname.endsWith("/")) pathname += "index.html";
      const filePath = resolve(root, `.${pathname}`);
      if (!filePath.startsWith(root)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const data = await readFile(filePath);
      res.writeHead(200, { "Content-Type": MIME[extname(filePath).toLowerCase()] || "application/octet-stream" });
      res.end(data);
    } catch {
      if (req.url === "/favicon.ico") {
        res.writeHead(204);
        res.end();
        return;
      }
      res.writeHead(404);
      res.end("Not found");
    }
  });
  await new Promise((res) => server.listen(0, "127.0.0.1", res));
  const { port } = server.address();
  return { server, url: `http://127.0.0.1:${port}${rel}` };
}

async function getFreePort() {
  return new Promise((res, rej) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", rej);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => res(port));
    });
  });
}

async function launchChrome(browserPath, profileDir) {
  const port = await getFreePort();
  const args = [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    "--remote-debugging-address=127.0.0.1",
    `--user-data-dir=${profileDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-extensions",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ];
  if (process.platform === "linux" && process.env.CI === "true") {
    args.push("--no-sandbox");
  }
  args.push("about:blank");
  const proc = spawn(browserPath, args, { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
  let stderr = "";
  proc.stderr?.on("data", (chunk) => {
    if (stderr.length < 1500) stderr += chunk.toString("utf8");
  });

  for (let i = 0; i < 120; i++) {
    if (proc.exitCode !== null) break;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) {
        const info = await res.json();
        return { proc, wsUrl: info.webSocketDebuggerUrl };
      }
    } catch {}
    await sleep(250);
  }
  try { proc.kill("SIGKILL"); } catch {}
  const detail = stderr.trim().split(/\r?\n/).slice(-3).join(" | ");
  throw new Error(`Headless browser failed to start${detail ? `: ${detail}` : ""}`);
}

// Runs inside the audit expression below, after LEGIBILITY_SOURCE, and reuses its helpers.
const TEMPLATE_TELLS_SOURCE = String.raw`
  const sample = (els) => els.slice(0, 4).map(sel).join(", ") + (els.length > 4 ? ", ..." : "");

  // 11. All-caps eyebrows above headings (one can be deliberate; repetition is the tell)
  const isAllCaps = (el) => {
    const text = (el.innerText || "").trim();
    const letters = text.replace(/[^\p{L}]/gu, "");
    if (text.length > 48 || letters.length < 2) return false;
    if (letters !== letters.toUpperCase() || letters === letters.toLowerCase()) return false;
    const transformed = [el, ...el.querySelectorAll("*")].some((n) => getComputedStyle(n).textTransform === "uppercase");
    return transformed || letters.length > 4;
  };
  const eyebrowOf = (heading) => {
    const prev = heading.previousElementSibling;
    if (!prev || !visible(prev) || /^(?:H[1-6]|IMG|NAV|BUTTON|TABLE|UL|OL)$/.test(prev.tagName)) return null;
    const smaller = parseFloat(getComputedStyle(prev).fontSize) < parseFloat(getComputedStyle(heading).fontSize);
    return smaller && isAllCaps(prev) ? prev : null;
  };
  const eyebrows = [...document.querySelectorAll("h1, h2, h3")].filter(visible).map(eyebrowOf).filter(Boolean);
  if (eyebrows.length >= 2) {
    add("WARN", "caps-eyebrow", "document", eyebrows.length + " headings sit under an all-caps eyebrow (" + sample(eyebrows) + "); cut the ones that add no information");
  }

  // 12. Colored left-edge accent stripes on cards and callouts
  const isColored = (color) => {
    const [r, g, b, a] = rgba(color);
    return a > 0.16 && Math.max(r, g, b) - Math.min(r, g, b) >= 32;
  };
  const px = (value) => parseFloat(value) || 0;
  const isStripeWidth = (value) => px(value) >= 2 && px(value) <= 12;
  const hasLeftStripe = (el, rect) => {
    const cs = getComputedStyle(el);
    const others = Math.max(px(cs.borderTopWidth), px(cs.borderRightWidth), px(cs.borderBottomWidth));
    if (isStripeWidth(cs.borderLeftWidth) && others < px(cs.borderLeftWidth) && isColored(cs.borderLeftColor)) return true;
    const inset = cs.boxShadow.match(/^(.+?) ([\d.]+)px 0px 0px 0px inset$/);
    if (inset && isStripeWidth(inset[2]) && isColored(inset[1])) return true;
    return ["::before", "::after"].some((pseudo) => {
      const ps = getComputedStyle(el, pseudo);
      return ps.content !== "none" && ps.content !== "normal" && ps.position === "absolute" && ps.left === "0px" &&
        isStripeWidth(ps.width) && px(ps.height) >= rect.height * 0.8 && isColored(ps.backgroundColor);
    });
  };
  const STRIPE_EXEMPT = "nav, pre, code, blockquote, [role='tablist'], [role='tree'], [role='menu'], [role='listbox'], [aria-current], [aria-selected]";
  const stripes = [...document.querySelectorAll("body *")].slice(0, 3000).filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width >= 120 && rect.height >= 32 && !el.closest(STRIPE_EXEMPT) && visible(el) && hasLeftStripe(el, rect);
  });
  if (stripes.length > 0) {
    add("WARN", "left-accent-stripe", "document", stripes.length + " element(s) use a colored left edge as an accent (" + sample(stripes) + "); use spacing, a full hairline, or an icon with a label");
  }

  // 13. Prototype controls left in the delivered page
  const REVIEW_CONTROLS = /\b(?:preview states?|state preview|(?:demo|prototype|review) (?:states?|controls?)|not shown to (?:users?|customers?|visitors?|members?|residents?|patients?|guests?|readers?)|simulate (?:an? )?(?:error|failure|loading|offline|empty)(?: state)?)\b/i;
  const reviewControl = document.body.innerText.match(REVIEW_CONTROLS);
  if (reviewControl) {
    add("FAIL", "review-controls", "document", "Prototype control visible in the page (\"" + reviewControl[0] + "\"); reach states through real use, a URL hash, or a separate file");
  }

  // 14. Text walls: long prose sections with no graphic, table, or form.
  // Long-form reading belongs in <article>, which is exempt.
  const VISUALS = "img, picture, video, canvas, table, form, figure, meter, progress, iframe, object, [role='img'], [data-visual]";
  const PROSE = "p, li, dd, dt, blockquote";
  const hasVisual = (root) =>
    [...root.querySelectorAll(VISUALS)].some(visible) ||
    [...root.querySelectorAll("svg")].some((svg) => visible(svg) && svg.getBoundingClientRect().width >= 64);
  const proseWords = (root) => [...root.querySelectorAll(PROSE)]
    .filter((el) => visible(el) && !el.querySelector(PROSE) && !el.closest("nav, footer, pre, dialog"))
    .map((el) => ((el.innerText || "").match(/\S+/g) || []).length)
    .filter((count) => count >= 12) // shorter blocks are scannable list items, not prose
    .reduce((sum, count) => sum + count, 0);
  const leafSections = [...document.querySelectorAll("section")].filter((s) => !s.querySelector("section"));
  const regions = leafSections.length > 0 ? leafSections : [document.querySelector("main") || document.body];
  for (const region of regions) {
    if (!visible(region) || region.closest("article") || region.querySelector("article") || hasVisual(region)) continue;
    const words = proseWords(region);
    if (words >= 150) {
      add("WARN", "text-wall", sel(region), words + " words of prose with no graphic, table, or form; cut it, or show it as a chart, diagram, or annotated picture");
    }
  }
`;

const buildAuditExpr = (targetWidth, targetHeight) => `(() => {
  const vw = window.innerWidth;
  const targetVw = ${targetWidth};
  const vh = window.innerHeight;
  const targetVh = ${targetHeight};
  const issues = [];
  const add = (level, rule, selector, detail) => issues.push({ level, rule, selector, detail });
  const sel = (el) => {
    if (!el || !el.tagName) return "document";
    const id = el.id ? "#" + el.id : "";
    const cls = typeof el.className === "string" ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map((c) => "." + c).join("") : "";
    return el.tagName.toLowerCase() + id + cls;
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  // 1. Horizontal overflow
  if (document.documentElement.scrollWidth > targetVw + 1 || document.documentElement.scrollWidth > vw + 1) {
    add("FAIL", "horizontal-overflow", "html", "scrollWidth " + document.documentElement.scrollWidth + "px exceeds viewport " + targetVw + "px");
  }

  // 2. HTML lang and viewport zoom lock
  if (!document.documentElement.getAttribute("lang")) {
    add("FAIL", "missing-lang", "html", "Missing lang attribute on <html>");
  }
  const vpMeta = document.querySelector('meta[name="viewport"]')?.getAttribute("content") || "";
  if (/user-scalable\\s*=\\s*(?:no|0)|maximum-scale\\s*=\\s*1(?:\\.0+)?\\b/i.test(vpMeta)) {
    add("FAIL", "zoom-disabled", 'meta[name="viewport"]', "Viewport meta disables pinch-zoom (" + vpMeta + ")");
  }

  // 3. Fallback font detection
  const bodyCs = getComputedStyle(document.body);
  const h1 = document.querySelector("h1");
  const h1Cs = h1 ? getComputedStyle(h1) : null;
  const loadedFonts = [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/['"]/g, ""));
  if (document.fonts.size > 0 && loadedFonts.length === 0) {
    add("WARN", "fonts-not-loaded", "document.fonts", "Declared web fonts did not finish loading");
  }
  for (const [label, cs] of [["body", bodyCs], ["h1", h1Cs]]) {
    if (cs && /^"?times(?: new roman)?"?/i.test(cs.fontFamily.trim())) {
      add("FAIL", "font-fallback-times", label, "Rendered in fallback Times font (" + cs.fontFamily + ")");
    }
  }

  // 4. Images: broken, missing alt, missing dimensions, upscaling
  for (const img of document.querySelectorAll("img")) {
    if (!visible(img)) continue;
    const r = img.getBoundingClientRect();
    if (!img.complete || img.naturalWidth === 0) {
      add("FAIL", "broken-image", sel(img), "Image failed to load (" + (img.getAttribute("src") || "no src") + ")");
      continue;
    }
    if (!img.hasAttribute("alt")) {
      add("FAIL", "missing-alt", sel(img), "Image missing alt attribute");
    }
    if (!img.getAttribute("width") && !img.getAttribute("height") && getComputedStyle(img).aspectRatio === "auto") {
      add("WARN", "missing-img-dimensions", sel(img), "Image lacks width/height or aspect-ratio (CLS risk)");
    }
    if (r.width > img.naturalWidth * 1.5 || r.height > img.naturalHeight * 1.5) {
      add("WARN", "photo-upscale", sel(img), "Rendered " + Math.round(r.width) + "x" + Math.round(r.height) + " exceeds natural " + img.naturalWidth + "x" + img.naturalHeight);
    }
  }

  // 5. Empty or stuck opacity-0 visual frames (visible in scroll but invisible)
  for (const el of document.querySelectorAll("canvas, video, [data-visual], figure")) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width >= 80 && r.height >= 80 && cs.display !== "none" && parseFloat(cs.opacity) < 0.05 && r.top < vh * 1.1 && r.bottom > 0) {
      add("FAIL", "empty-visual", sel(el), "Visual frame near viewport is stuck at opacity " + cs.opacity);
    }
  }

  // 6. Accessibility: unlabeled inputs, icon-only buttons, mobile touch targets & iOS 16px input floor
  for (const input of document.querySelectorAll("input, textarea, select")) {
    if (input.type === "hidden" || !visible(input)) continue;
    const hasLabel = Boolean(
      input.getAttribute("aria-label") ||
      input.getAttribute("aria-labelledby") ||
      input.closest("label") ||
      (input.id && document.querySelector('label[for="' + CSS.escape(input.id) + '"]'))
    );
    if (!hasLabel) {
      add("FAIL", "unlabeled-input", sel(input), "Form control has no programmatic label");
    }
    const fs = parseFloat(getComputedStyle(input).fontSize);
    if (targetVw <= 480 && fs < 16) {
      add("FAIL", "ios-input-zoom", sel(input), "Mobile input font-size is " + fs + "px (< 16px triggers iOS zoom)");
    }
  }

  for (const btn of document.querySelectorAll("button, a[href], [role='button']")) {
    if (!visible(btn)) continue;
    const text = (btn.innerText || "").trim();
    const aria = (btn.getAttribute("aria-label") || btn.getAttribute("aria-labelledby") || btn.getAttribute("title") || "").trim();
    if (!text && !aria) {
      add("FAIL", "unlabeled-control", sel(btn), "Icon-only control missing accessible name (aria-label)");
    }
    if (targetVw <= 480) {
      const r = btn.getBoundingClientRect();
      if (btn.tagName === "BUTTON" && (r.width < 40 || r.height < 40)) {
        add("WARN", "small-touch-target", sel(btn), "Mobile button is " + Math.round(r.width) + "x" + Math.round(r.height) + "px (target >= 44px)");
      }
    }
  }

  // 7. Legibility: short last lines, contrast, field edges, faint marks, small text
${LEGIBILITY_SOURCE}
  // 8. Text touching bordered/filled container edges & transition: all check
  let transitionAllCount = 0;
  for (const el of [...document.querySelectorAll("*")].slice(0, 800)) {
    const cs = getComputedStyle(el);
    if (cs.transitionProperty === "all" && cs.transitionDuration !== "0s") {
      transitionAllCount++;
    }
  }
  if (transitionAllCount > 0) {
    add("WARN", "transition-all", "document", transitionAllCount + " element(s) use transition: all; list explicit properties instead");
  }

  // 9. WebGL canvas cap
  const canvases = [...document.querySelectorAll("canvas")].filter(visible);
  if (canvases.length > 4) {
    add("FAIL", "webgl-cap", "canvas", canvases.length + " visible canvas elements exceed 4-context budget");
  }

  // 10. Offscreen running infinite CSS animations (including ::before / ::after)
  const offscreenAnimOwners = [];
  for (const el of [...document.querySelectorAll("*")].slice(0, 800)) {
    const baseCs = getComputedStyle(el);
    if (baseCs.display === "none" || baseCs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const effectiveVw = Math.min(vw, targetVw);
    const effectiveVh = Math.min(vh, targetVh);
    const offscreen = r.bottom < -40 || r.top > effectiveVh + 40 || r.right < -40 || r.left > effectiveVw + 40;
    if (!offscreen) continue;
    for (const pseudo of [null, "::before", "::after"]) {
      const cs = pseudo ? getComputedStyle(el, pseudo) : baseCs;
      if (pseudo && (cs.content === "none" || cs.content === "normal")) continue;
      if (
        cs.animationName &&
        cs.animationName !== "none" &&
        cs.animationPlayState === "running" &&
        cs.animationIterationCount.split(",").some((c) => c.trim() === "infinite")
      ) {
        offscreenAnimOwners.push(sel(el) + (pseudo || "") + " (" + cs.animationName + ")");
      }
    }
  }
  if (offscreenAnimOwners.length > 0) {
    const sample = offscreenAnimOwners.slice(0, 4).join(", ");
    add(
      "WARN",
      "offscreen-animation",
      "document",
      offscreenAnimOwners.length + " offscreen infinite CSS animation(s) still running: " + sample + "; pause via IntersectionObserver",
    );
  }

${TEMPLATE_TELLS_SOURCE}
  return { vw, vh, scrollHeight: document.documentElement.scrollHeight, issues };
})()`;

const CONTRAST_RULES = new Set(["text-contrast", "field-contrast", "faint-marks"]);

async function runAudit(cdp, sessionId, width, height) {
  const res = await cdp.send("Runtime.evaluate", { expression: buildAuditExpr(width, height), returnByValue: true }, sessionId);
  if (res.exceptionDetails) {
    const reason = res.exceptionDetails.exception?.description || res.exceptionDetails.text;
    throw new Error(`page audit did not complete at ${width}px: ${reason}`);
  }
  return res.result?.value?.issues ?? [];
}

async function setColorScheme(cdp, sessionId, value) {
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value }] }, sessionId);
}

const CLS_OBSERVER_INIT = `(() => {
  window.__vinciCls = { total: 0, entries: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__vinciCls.total += e.value;
        window.__vinciCls.entries.push({
          t: Math.round(e.startTime),
          value: Number(e.value.toFixed(4)),
          sources: (e.sources || []).map((s) => s.node ? s.node.tagName.toLowerCase() + (s.node.id ? "#" + s.node.id : "") : "unknown"),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
})();`;

function parseArgs(argv) {
  let target = null;
  let root = null;
  let widths = [1440, 1024, 390];
  let shots = null;
  let waiversPath = null;
  let checkCls = true;
  let checkStress = true;
  let asJson = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root") root = argv[++i];
    else if (a === "--widths") widths = argv[++i].split(",").map(Number).filter((n) => n >= 320 && n <= 3840);
    else if (a === "--shots") shots = argv[++i];
    else if (a === "--waivers") waiversPath = argv[++i];
    else if (a === "--no-cls") checkCls = false;
    else if (a === "--no-stress") checkStress = false;
    else if (a === "--json") asJson = true;
    else if (a === "-h" || a === "--help") {
      process.stdout.write("Usage: node page-check.mjs <file.html|url> [--root dir] [--widths 1440,1024,390] [--shots dir] [--waivers json] [--no-cls] [--no-stress] [--json]\n");
      process.exit(0);
    } else if (a.startsWith("--")) {
      process.stderr.write(`page-check: unknown option ${a}\n`);
      process.exit(2);
    } else if (!target) {
      target = a;
    }
  }
  if (!target) {
    process.stderr.write("page-check: pass a local HTML file or http(s) URL\n");
    process.exit(2);
  }
  return { target, root, widths, shots, waiversPath, checkCls, checkStress, asJson };
}

async function main() {
  if (typeof WebSocket === "undefined" || typeof fetch === "undefined") {
    process.stderr.write("page-check: Node 22+ is required (global WebSocket and fetch)\n");
    process.exit(2);
  }
  const opts = parseArgs(process.argv.slice(2));
  const browserPath = findBrowser();
  if (!browserPath) {
    process.stderr.write("page-check: no local Chrome/Edge/Chromium found (set CHROME_PATH)\n");
    process.exit(2);
  }

  let waivers = [];
  if (opts.waiversPath) {
    const parsed = JSON.parse(await readFile(resolve(opts.waiversPath), "utf8"));
    waivers = Array.isArray(parsed) ? parsed : (parsed.waivers ?? []);
  }

  let url = opts.target;
  let server = null;
  if (!/^https?:\/\//i.test(url)) {
    let targetFile = resolve(url);
    const info = await stat(targetFile).catch(() => null);
    if (!info) {
      process.stderr.write(`page-check: file not found: ${targetFile}\n`);
      process.exit(2);
    }
    if (info.isDirectory()) targetFile = join(targetFile, "index.html");
    const started = await startStaticServer(targetFile, opts.root);
    server = started.server;
    url = started.url;
  }

  if (opts.shots) await mkdir(resolve(opts.shots), { recursive: true });
  const profileDir = join(tmpdir(), `vinci-page-check-${process.pid}`);
  const { proc, wsUrl } = await launchChrome(browserPath, profileDir);
  const cdp = new CDP(wsUrl);
  await cdp.connect();

  const allFindings = [];
  const appliedWaivers = [];
  const record = (viewport, level, rule, selector, detail) => {
    const waiver = waivers.find((w) => w.rule === rule && (!w.selector || w.selector === selector));
    if (waiver) {
      appliedWaivers.push({ viewport, rule, selector, reason: waiver.reason || "waived" });
      return;
    }
    allFindings.push({ viewport, level, rule, selector, detail });
  };

  try {
    for (const width of opts.widths) {
      const height = width <= 480 ? 844 : 900;
      const isMobile = width <= 480;
      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      const consoleErrors = [];
      const failedRequests = [];

      const offExc = cdp.on("Runtime.exceptionThrown", (p, sid) => {
        if (sid === sessionId) consoleErrors.push(p.exceptionDetails?.text || "Uncaught exception");
      });
      const offLog = cdp.on("Log.entryAdded", (p, sid) => {
        if (sid === sessionId && p.entry?.level === "error") consoleErrors.push(p.entry.text || "Console error");
      });
      const offNet = cdp.on("Network.responseReceived", (p, sid) => {
        if (sid === sessionId && p.response?.status >= 400) failedRequests.push(`${p.response.status} ${p.response.url}`);
      });

      try {
        await cdp.send("Page.enable", {}, sessionId);
        await cdp.send("Runtime.enable", {}, sessionId);
        await cdp.send("Log.enable", {}, sessionId);
        await cdp.send("Network.enable", {}, sessionId);
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width, height, deviceScaleFactor: isMobile ? 2 : 1, mobile: isMobile,
        }, sessionId);
        await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: CLS_OBSERVER_INIT }, sessionId);
        await setColorScheme(cdp, sessionId, "light");

        if (opts.checkCls) {
          await cdp.send("Network.setCacheDisabled", { cacheDisabled: true }, sessionId);
          await cdp.send("Network.emulateNetworkConditions", {
            offline: false,
            latency: 400,
            downloadThroughput: 180000,
            uploadThroughput: 84000,
          }, sessionId);
          if (isMobile) {
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }, sessionId);
          }
        }

        await cdp.send("Page.navigate", { url }, sessionId);
        await sleep(opts.checkCls ? 2500 : 1200);

        for (const err of consoleErrors) record(width, "FAIL", "console-error", "console", err);
        for (const req of failedRequests) record(width, "FAIL", "failed-asset", "network", req);

        const lightIssues = await runAudit(cdp, sessionId, width, height);
        for (const issue of lightIssues) record(width, issue.level, issue.rule, issue.selector, issue.detail);

        if (opts.checkCls) {
          const clsRes = await cdp.send("Runtime.evaluate", { expression: "window.__vinciCls", returnByValue: true }, sessionId);
          const cls = clsRes.result?.value?.total ?? 0;
          if (cls > 0.1) {
            record(width, "FAIL", "cls-throttled", "document", `Throttled CLS ${cls.toFixed(3)} exceeds 0.10`);
          } else if (cls > 0.05) {
            record(width, "WARN", "cls-throttled", "document", `Throttled CLS ${cls.toFixed(3)} exceeds 0.05`);
          }
        }

        if (opts.shots) {
          const shot = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
          await writeFile(join(resolve(opts.shots), `viewport-${width}.png`), Buffer.from(shot.data, "base64"));
        }

        // A page that follows the system theme has a second set of colors to measure
        await setColorScheme(cdp, sessionId, "dark");
        await sleep(500);
        const seen = new Set(lightIssues.map((i) => i.rule + i.selector + i.detail));
        for (const issue of await runAudit(cdp, sessionId, width, height)) {
          if (!CONTRAST_RULES.has(issue.rule) || seen.has(issue.rule + issue.selector + issue.detail)) continue;
          record(width, issue.level, issue.rule, issue.selector, `${issue.detail} (dark theme)`);
        }
        await setColorScheme(cdp, sessionId, "light");

        if (opts.checkStress && (width === 1440 || width === 390)) {
          const stressRes = await cdp.send("Runtime.evaluate", {
            expression: `(() => {
              const h1 = document.querySelector("h1");
              if (!h1) return { overflow: false };
              const orig = h1.textContent;
              h1.textContent = "Wochenendöffnungszeiten " + orig;
              const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
              h1.textContent = orig;
              return { overflow, scrollWidth: document.documentElement.scrollWidth, vw: window.innerWidth };
            })()`,
            returnByValue: true,
          }, sessionId);
          if (stressRes.result?.value?.overflow) {
            record(width, "WARN", "compound-word-overflow", "h1", "Long unbroken compound word causes horizontal overflow");
          }
        }
      } finally {
        offExc();
        offLog();
        offNet();
        try { await cdp.send("Target.closeTarget", { targetId }); } catch {}
      }
    }
  } finally {
    cdp.close();
    try { proc.kill("SIGKILL"); } catch {}
    if (server) server.close();
    await sleep(300);
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
  }

  const failCount = allFindings.filter((f) => f.level === "FAIL").length;
  const warnCount = allFindings.filter((f) => f.level === "WARN").length;

  if (opts.asJson) {
    process.stdout.write(`${JSON.stringify({ url, widths: opts.widths, failCount, warnCount, findings: allFindings, waivers: appliedWaivers }, null, 2)}\n`);
  } else {
    for (const f of allFindings) {
      process.stdout.write(`${f.level.padEnd(4)} [${f.viewport}px][${f.rule}] ${f.selector}: ${f.detail}\n`);
    }
    for (const w of appliedWaivers) {
      process.stdout.write(`WAIVED [${w.viewport}px][${w.rule}] ${w.selector}: ${w.reason}\n`);
    }
    process.stdout.write(`page-check: checked ${opts.widths.join(",")}px, ${failCount} FAIL, ${warnCount} WARN, ${appliedWaivers.length} WAIVED\n`);
  }
  process.exitCode = failCount > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    process.stderr.write(`page-check: ${err.message}\n`);
    process.exit(2);
  });
}
