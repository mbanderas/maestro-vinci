import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { lintText } from "../skills/vinci/scripts/copy-lint.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const COPY_LINT = join(ROOT, "skills", "vinci", "scripts", "copy-lint.mjs");
const PAGE_CHECK = join(ROOT, "skills", "vinci", "scripts", "page-check.mjs");

function hasBrowser() {
  return [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].some((p) => p && existsSync(p));
}

test("copy-lint detects residue, vague CTAs, default cast, stale year, and slop clusters", () => {
  const dirty = `<!doctype html><html lang="en"><body>
    <h1>Unlock the power of seamless synergy</h1>
    <p>Certainly! Welcome Maya Anders from Acme Co. State: Unavailable. © 2023</p>
    <button>Learn more</button>
  </body></html>`;
  const { findings } = lintText(dirty, { file: "dirty.html", ext: ".html", year: 2026 });
  const rules = new Set(findings.filter((f) => f.level === "FAIL").map((f) => f.rule));
  assert.ok(rules.has("residue-chatbot"));
  assert.ok(rules.has("default-cast"));
  assert.ok(rules.has("internal-state"));
  assert.ok(rules.has("stale-year"));
  assert.ok(rules.has("vague-cta"));
  assert.ok(rules.has("slop-cluster"));
  assert.ok(rules.has("stock-phrase"));
});

test("copy-lint respects scoped waivers and passes clean copy", async () => {
  const clean = `<!doctype html><html lang="en"><body>
    <h1>Knitwear built for northern coastal weather</h1>
    <p>Seamless merino shoulders reduce chafing under heavy packs. © 2026 North Harbor Looms.</p>
    <a href="/catalog">Browse sweaters</a>
  </body></html>`;
  const temp = await mkdtemp(join(tmpdir(), "vinci-copy-lint-"));
  try {
    const htmlPath = join(temp, "index.html");
    const waiversPath = join(temp, "waivers.json");
    await writeFile(htmlPath, clean, "utf8");
    await writeFile(waiversPath, JSON.stringify({
      waivers: [{ rule: "slop-word", match: "seamless", reason: "Literal knitwear construction" }],
    }), "utf8");
    const res = spawnSync(process.execPath, [COPY_LINT, htmlPath, "--waivers", waiversPath, "--year", "2026", "--json"], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(res.status, 0, res.stderr || res.stdout);
    const out = JSON.parse(res.stdout);
    assert.equal(out.failCount, 0);
    assert.equal(out.warnCount, 0);
    assert.equal(out.waivers.length, 1);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

function separatorMatch(raw, ext) {
  const { findings } = lintText(raw, { file: `sample${ext}`, ext, year: 2026 });
  const hit = findings.find((f) => f.rule === "separator-join");
  if (hit) assert.equal(hit.level, "WARN");
  return hit?.match ?? null;
}

test("copy-lint warns on separator-joined words without flagging code or titles", () => {
  assert.equal(separatorMatch("<p>Oslo · 12 rooms · Open</p>", ".html"), "2 separator(s)");
  assert.equal(separatorMatch("<p>Docs | Support</p>", ".html"), "1 separator(s)");
  assert.equal(separatorMatch("<span>Oslo</span> <span aria-hidden=\"true\">&middot;</span> <span>Open</span>", ".html"), "1 separator(s)");
  assert.equal(separatorMatch("<p>{city} · {`${count} rooms`}</p>", ".tsx"), "1 separator(s)");

  assert.equal(separatorMatch("<title>Rooms | Harbor House</title><p>Twelve rooms in Oslo.</p>", ".html"), null);
  assert.equal(separatorMatch("<ul><li>• Oslo</li><li>• Bergen</li></ul><code>a | b</code>", ".html"), null);
  assert.equal(separatorMatch("type Id = string | number;\n// a · b\nexport const X = () => <p>Rooms</p>;", ".tsx"), null);
  assert.equal(separatorMatch("| City | Rooms |\n|---|---|\n| Oslo | 12 |\n", ".md"), null);
});

const words = (count) => Array.from({ length: count }, (_, i) => `word${i}`).join(" ");
const tellsPage = (css, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" /><title>Tells</title>
<style>body { margin: 0; padding: 24px; font: 16px/1.5 system-ui, sans-serif; } h2 { font-size: 28px; } ${css}</style>
</head><body><main>${body}</main></body></html>`;

const TELL_RULES = ["caps-eyebrow", "left-accent-stripe", "text-wall"];
const LEGIBILITY_RULES = ["terminal-runt", "off-center-glyph", "text-contrast", "field-contrast", "faint-marks", "small-text", "tiny-text", "tiny-chart-text", "review-controls"];

async function pageCheckFindings(html, rules) {
  const temp = await mkdtemp(join(tmpdir(), "vinci-tells-"));
  try {
    const path = join(temp, "index.html");
    await writeFile(path, html, "utf8");
    const res = spawnSync(process.execPath, [PAGE_CHECK, path, "--widths", "1440", "--no-cls", "--no-stress", "--json"], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert.notEqual(res.status, 2, res.stderr);
    return JSON.parse(res.stdout).findings.filter((f) => rules.includes(f.rule));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

test("page-check warns on eyebrows, accent stripes, and text walls", { skip: !hasBrowser() || typeof WebSocket === "undefined" }, async () => {
  const findings = await pageCheckFindings(tellsPage(
    `.eyebrow { font-size: 12px; text-transform: uppercase; }
     .a { border-left: 4px solid oklch(60% 0.2 250); padding: 16px; }
     .b { box-shadow: inset 4px 0 0 #d33; padding: 16px; }
     .c { position: relative; padding: 16px; }
     .c::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: #2a7; }`,
    `<section><p class="eyebrow">Our rooms</p><h2>Rooms over the harbor</h2></section>
     <section><p class="eyebrow">Our food</p><h2>Dinner from the boats</h2></section>
     <div class="a">Bordered callout</div><div class="b">Shadow callout</div><div class="c">Pseudo callout</div>
     <section id="wall"><h2>House rules</h2><ul><li><p>${words(80)}</p></li><li>${words(80)}</li></ul></section>`,
  ), TELL_RULES);
  const byRule = new Map(findings.map((f) => [f.rule, f]));
  assert.deepEqual([...byRule.keys()].sort(), ["caps-eyebrow", "left-accent-stripe", "text-wall"]);
  assert.ok(findings.every((f) => f.level === "WARN"));
  assert.match(byRule.get("caps-eyebrow").detail, /^2 headings/);
  assert.match(byRule.get("left-accent-stripe").detail, /^3 element/);
  assert.equal(byRule.get("text-wall").selector, "section#wall");
});

test("page-check leaves deliberate and functional uses alone", { skip: !hasBrowser() || typeof WebSocket === "undefined" }, async () => {
  const findings = await pageCheckFindings(tellsPage(
    `.eyebrow { font-size: 12px; text-transform: uppercase; }
     .plain { font-size: 14px; }
     blockquote, nav a { border-left: 3px solid #2a7; display: block; padding: 12px; min-height: 40px; }
     .neutral { border-left: 4px solid #777; padding: 16px; }
     .outlined { border: 2px solid #2a7; padding: 16px; }`,
    `<nav><a href="#x" aria-current="page">Current page in a rail</a></nav>
     <section><p class="eyebrow">New rooms</p><h2>One deliberate eyebrow</h2></section>
     <section><p class="plain">FAQ</p><h2>An acronym is not an eyebrow</h2></section>
     <blockquote>A quotation keeps its rule.</blockquote>
     <div class="neutral">Neutral edge</div><div class="outlined">Full outline</div>
     <section><ul>${`<li>${words(5)}</li>`.repeat(40)}</ul></section>
     <section><ul>${`<li><h3>Plan</h3><ul>${`<li>${words(4)}</li>`.repeat(20)}</ul></li>`.repeat(3)}</ul></section>
     <article><section><p>${words(200)}</p></section></article>
     <section><p>${words(200)}</p><table><tr><td>Room</td><td>12</td></tr></table></section>`,
  ), TELL_RULES);
  assert.deepEqual(findings, []);
});

test("page-check flags unreadable text, fields, marks, wraps, and review controls", { skip: !hasBrowser() || typeof WebSocket === "undefined" }, async () => {
  const findings = await pageCheckFindings(tellsPage(
    `body { background: #fff; color: #222; }
     .pale { color: #aaa; }
     .auto { color: #333; }
     @media (prefers-color-scheme: dark) { body { background: #111; color: #eee; } .auto { color: #444; } }
     .wrap { width: 26ch; font: 16px/1.5 monospace; }
     input { border: 1px solid #ccc; background: #fff; font-size: 16px; padding: 8px; }
     .marks { display: grid; grid-template-columns: repeat(5, 20px); gap: 4px; width: 200px; }
     .marks i { display: block; height: 20px; background: #ddd; }
     .note { font-size: 11px; }
     .badge { display: inline-block; box-sizing: border-box; width: 34px; height: 34px; padding-top: 1px; background: #146; color: #fff; font: 700 20px/20px sans-serif; text-align: center; }`,
    `<h1>Rooms</h1><span class="badge">C</span><p class="pale">Checked in</p><p class="auto">Open today</p>
     <ul><li class="wrap">Breakfast is served until ten</li></ul>
     <label for="name">Name</label> <input id="name" />
     <div class="marks" role="img" aria-label="Ten rooms">${"<i></i>".repeat(10)}</div>
     <p class="note">${words(60)}</p><footer>Preview states <button type="button">Loading</button></footer>`,
  ), LEGIBILITY_RULES);
  const has = (rule, level, detail) => assert.ok(
    findings.some((f) => f.rule === rule && f.level === level && detail.test(f.detail)),
    `${rule} ${detail} missing from ${JSON.stringify(findings)}`,
  );
  has("text-contrast", "FAIL", /#aaaaaa on #ffffff is 2.32:1/);
  has("text-contrast", "FAIL", /#444444 on #111111 .*dark theme/);
  has("terminal-runt", "FAIL", /"ten"/);
  has("off-center-glyph", "WARN", /^"C" sits .*px too high/);
  has("field-contrast", "FAIL", /1.61:1/);
  has("faint-marks", "WARN", /^10 marks in #dddddd/);
  has("small-text", "WARN", /% of words/);
  has("tiny-text", "WARN", /^1 text block/);
  has("review-controls", "FAIL", /Preview states/);
});

test("page-check legibility rules leave readable and unmeasurable cases alone", { skip: !hasBrowser() || typeof WebSocket === "undefined" }, async () => {
  const findings = await pageCheckFindings(tellsPage(
    `body { background: #fff; color: #222; }
     .photo { position: relative; background: #333; } .photo svg { position: absolute; inset: 0; } .photo p { position: relative; color: #888; }
     .hero { background: linear-gradient(#222, #555); color: #777; }
     .search { display: flex; width: 240px; border: 1px solid #666; } .search input { border: 0; background: none; font-size: 16px; padding: 8px; }
     .parked { width: 40px; height: 40px; overflow: hidden; text-indent: -4000px; background: #cde; color: #abc; }
     .marks { display: grid; grid-template-columns: repeat(5, 20px); gap: 4px; width: 200px; }
     .marks i { display: block; height: 20px; background: #777; } .marks .outlined { background: #eee; border: 1px solid #555; box-sizing: border-box; }
     .badge { display: inline-block; width: 34px; height: 34px; background: #146; color: #fff; font: 700 20px/34px sans-serif; text-align: center; }
     .bar { display: block; width: 40px; height: 40px; background: #146; color: #fff; font: 700 16px/16px sans-serif; }
     .track { width: 200px; height: 30px; background: #eee; } .track b { display: block; width: 60%; height: 100%; background: #265; }
     .wrap { width: 26ch; font: 16px/1.5 monospace; }`,
    `<h1>Rooms</h1><span class="badge">C</span><div role="img" aria-label="Nine rooms"><span class="bar">9</span></div><div class="photo"><svg width="300" height="60"></svg><p>Caption on a picture</p></div>
     <p class="hero">Text over a gradient</p><button type="button" class="parked">Search the site</button>
     <button type="button" disabled style="color:#bbb;background:#eee">Not yet</button>
     <label for="q">Search</label><div class="search"><input id="q" /></div>
     <div class="marks" role="img" aria-label="Ten rooms">${"<i></i>".repeat(8)}<i class="outlined"></i><i class="outlined"></i></div>
     <figure><div class="track"><b></b></div><figcaption>Six rooms of ten are taken</figcaption></figure>
     <ul><li class="wrap">Breakfast is served until ten daily</li></ul>`,
  ), LEGIBILITY_RULES);
  assert.deepEqual(findings, []);
});

test("page-check passes clean HTML and flags defects on broken HTML", { skip: !hasBrowser() || typeof WebSocket === "undefined" }, async () => {
  const temp = await mkdtemp(join(tmpdir(), "vinci-page-check-"));
  try {
    const cleanHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Clean Page</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; color: #16181c; background: #f6f5f2; padding: 24px; }
    main { max-width: 680px; margin: 0 auto; }
    h1 { font-size: 24px; line-height: 1.2; margin: 0 0 12px; text-wrap: balance; }
    p { font-size: 16px; line-height: 1.5; margin: 0 0 16px; text-wrap: pretty; }
    input { font-size: 16px; padding: 10px 12px; }
    button { min-height: 44px; min-width: 44px; padding: 10px 16px; }
    @keyframes gentle-pulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
    .paused-offscreen { margin-top: 2200px; width: 24px; height: 24px; animation: gentle-pulse 2s ease-in-out infinite; animation-play-state: paused; }
  </style>
</head>
<body>
  <main>
    <h1>Coastal field sensors</h1>
    <p>Every enclosure ships calibrated for cold salt fog and steady winter weather across coastal monitoring stations worldwide.</p>
    <label for="email">Work email</label>
    <input id="email" type="email" />
    <button type="button">Request spec sheet</button>
    <div class="paused-offscreen" aria-hidden="true"></div>
  </main>
</body>
</html>`;
    const cleanPath = join(temp, "clean.html");
    const shotsDir = join(temp, "shots");
    await writeFile(cleanPath, cleanHtml, "utf8");

    const cleanRes = spawnSync(process.execPath, [PAGE_CHECK, cleanPath, "--widths", "1440,390", "--shots", shotsDir, "--no-cls", "--json"], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(cleanRes.status, 0, cleanRes.stderr || cleanRes.stdout);
    const cleanOut = JSON.parse(cleanRes.stdout);
    assert.equal(cleanOut.failCount, 0);
    assert.ok(!cleanOut.findings.some((f) => f.rule === "offscreen-animation"));
    assert.ok(existsSync(join(shotsDir, "viewport-1440.png")));
    assert.ok(existsSync(join(shotsDir, "viewport-390.png")));

    const brokenHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <title>Broken Page</title>
  <style>
    body { font-family: "Times New Roman", serif; margin: 0; }
    .wide { width: 1600px; }
    h1 { width: 280px; font-size: 28px; }
    input { font-size: 12px; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .offscreen-spinner { margin-top: 2200px; width: 32px; height: 32px; animation: spin 1s linear infinite; }
  </style>
</head>
<body>
  <div class="wide">
    <h1>A heading specifically crafted to leave one tiny word on line two ok</h1>
    <input type="text" />
    <button type="button"></button>
    <div class="offscreen-spinner" aria-hidden="true"></div>
  </div>
</body>
</html>`;
    const brokenPath = join(temp, "broken.html");
    await writeFile(brokenPath, brokenHtml, "utf8");

    const brokenRes = spawnSync(process.execPath, [PAGE_CHECK, brokenPath, "--widths", "390", "--no-cls", "--no-stress", "--json"], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(brokenRes.status, 1);
    const brokenOut = JSON.parse(brokenRes.stdout);
    const brokenRules = new Set(brokenOut.findings.filter((f) => f.level === "FAIL").map((f) => f.rule));
    const brokenWarns = new Set(brokenOut.findings.filter((f) => f.level === "WARN").map((f) => f.rule));
    assert.ok(brokenRules.has("missing-lang"));
    assert.ok(brokenRules.has("zoom-disabled"));
    assert.ok(brokenRules.has("horizontal-overflow"));
    assert.ok(brokenRules.has("font-fallback-times"));
    assert.ok(brokenRules.has("unlabeled-input"));
    assert.ok(brokenRules.has("ios-input-zoom"));
    assert.ok(brokenRules.has("unlabeled-control"));
    assert.ok(brokenRules.has("terminal-runt"));
    assert.ok(brokenWarns.has("offscreen-animation"));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
