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
