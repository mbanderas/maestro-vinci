#!/usr/bin/env node
/**
 * Maestro: Vinci copy-lint.mjs
 * Zero-dependency, layout-agnostic linter for 1st/2nd-generation AI copy tells,
 * chatbot residue, default-cast names, internal state leakage, separator-joined
 * strings, and stale dates.
 *
 * Usage:
 *   node skills/vinci/scripts/copy-lint.mjs <file-or-dir> [more...] [--waivers .vinci/waivers.json] [--year 2026] [--json]
 *
 * Exit codes:
 *   0 = clean (or warnings only)
 *   1 = one or more FAIL findings
 *   2 = usage or file-read error
 */

import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SUPPORTED_EXT = new Set([".html", ".htm", ".md", ".txt", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);

const RESIDUE_PATTERNS = [
  { id: "residue-chatbot", re: /\bCertainly!|\bI hope this helps\b|\bAs an AI language model\b/gi, msg: "Chatbot reply residue left in page copy" },
  { id: "residue-placeholder", re: /\[(?:Company Name|Product Name|Your Brand|Brand Name|TODO(?::[^\]]*)?|NEED(?::[^\]]*)?|Insert [^\]]+)\]|\{\{[^}]{1,40}\}\}/gi, msg: "Unresolved template placeholder left in copy" },
  { id: "residue-lorem", re: /\blorem ipsum\b|\bheadline goes here\b|\btitle goes here\b|\bcoming soon\b|\bTO CONFIRM\b/gi, msg: "Placeholder copy or unresolved uncertainty marker" },
];

const INTERNAL_LEAK_PATTERNS = [
  { id: "internal-state", re: /\b(?:State:\s*Unavailable|Reason:\s*no producer connected|decisions:\s*0)\b/gi, msg: "Internal runtime state string exposed in user-facing copy" },
  { id: "meta-design-self-ref", re: /\b(?:this section shows|below, you(?:'|’)ll find|we(?:'|’)ve added this section)\b/gi, msg: "Meta/process commentary describing the page itself" },
];

const VAGUE_CTA_RE = /<(?:a|button)\b[^>]*>\s*(?:click here|learn more|read more|submit)\s*<\/(?:a|button)>/gi;

const SLOP_WORDS = [
  "delve", "tapestry", "testament to", "multifaceted", "paradigm", "myriad", "plethora",
  "supercharge", "turbocharge", "cutting-edge", "revolutionary", "transformative", "holistic",
  "next-level", "next-generation", "world-class", "best-in-class", "game-changer",
  "game-changing", "state-of-the-art", "synergy", "reimagine", "unparalleled", "unrivalled",
  "unleash", "empower", "seamless", "effortless",
];

const STOCK_PHRASES = [
  "in today's fast-paced world",
  "unlock the power of",
  "say goodbye to",
  "imagine a world where",
  "look no further",
  "one-stop shop",
  "in just a few clicks",
  "at your fingertips",
  "trusted by teams worldwide",
  "join thousands of",
  "ready to transform your",
  "empowering teams to do their best work",
  "where great work happens",
];

const DEFAULT_CAST_RE = /\b(?:Maya Anders|Priya (?:Raman|Shah|Nair|Krishnamurthy)|Amara Okafor|Elena Rostova|Elara Vance|Sarah J\.|Acme Co(?:rp)?\.?|Northwind Traders|Brightloop|Halcyon Labs)\b/gi;

const VIRTUE_WORDS = [
  "honest", "quietly", "thoughtful", "intentional", "carefully", "steady", "genuinely", "dependable",
];

const TIMID_QUALIFIER_RE = /\b(?:we checked|we measured|we verified)\b/gi;
const NEGATION_RUN_RE = /\bno\s+[a-z][a-z-]{1,18},\s+no\s+[a-z][a-z-]{1,18}/gi;
const CONTRAST_SUB_RE = /\b(?:rather than|instead of|without the)\b/gi;
const INVENTED_SPECIFIC_RE = /\bBatch No\.\s*\d+|\bfrom the window of Room \d+/gi;

function decodeEntities(text) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;|&#8212;/gi, "\u2014")
    .replace(/&middot;|&#183;/gi, "\u00b7")
    .replace(/&bull;|&#8226;/gi, "\u2022")
    .replace(/&rarr;|&#8594;/gi, "\u2192");
}

function stripNonVisibleHtml(raw) {
  let s = raw;
  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<(script|style|svg|code|pre|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
  s = s.replace(/<[^>]+(?:\bhidden\b|\baria-hidden\s*=\s*["']true["']|\bdata-ui-mock\b)[^>]*>[\s\S]*?<\/[a-z0-9-]+>/gi, " ");
  return s;
}

function extractVisibleText(raw, ext) {
  if (ext === ".html" || ext === ".htm") {
    const cleaned = stripNonVisibleHtml(raw);
    return decodeEntities(cleaned.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  }
  if (ext === ".md") {
    const cleaned = raw
      .replace(/^---[\s\S]*?---\r?\n/, "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`[^`]+`/g, " ");
    return decodeEntities(cleaned.replace(/\s+/g, " ").trim());
  }
  if (ext === ".jsx" || ext === ".tsx" || ext === ".vue" || ext === ".svelte" || ext === ".astro") {
    const cleaned = stripNonVisibleHtml(raw).replace(/\/\*[\s\S]*?\*\//g, " ");
    const chunks = [];
    for (const m of cleaned.matchAll(/>([^<>{]{2,})</g)) {
      const t = m[1].trim();
      if (t) chunks.push(t);
    }
    return decodeEntities(chunks.join(" ").replace(/\s+/g, " ").trim());
  }
  return decodeEntities(raw.replace(/\s+/g, " ").trim());
}

const NON_COPY_RE = /<(script|style|svg|code|pre|template|noscript|title)\b[^>]*>[\s\S]*?<\/\1>/gi;
const BLOCK_TAG_RE = /<\/?(?:address|article|aside|br|dd|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|nav|ol|p|section|table|tbody|td|th|thead|tr|ul)\b[^>]*>/gi;

/**
 * Counts words joined on one line by a dot, bullet, or pipe. Pipes count only in
 * HTML, because they are type unions in component code and table syntax in
 * Markdown. Separators marked aria-hidden still count: readers see them.
 */
function countSeparatorJoins(raw, ext) {
  if (ext === ".html" || ext === ".htm") {
    const lines = decodeEntities(raw.replace(/<!--[\s\S]*?-->/g, " ").replace(NON_COPY_RE, " "))
      .replace(/\s+/g, " ")
      .replace(BLOCK_TAG_RE, "\n")
      .replace(/<[^>]+>/g, " ");
    return (lines.match(/(?<=\S[ \t]+)[·•|](?=[ \t]+\S)/g) || []).length;
  }
  const lines = decodeEntities(raw)
    .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|```[\s\S]*?```|`[^`$\n]+`/g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
  return (lines.match(/(?<=\S[ \t]+)[·•](?=[ \t]+\S)/g) || []).length;
}

async function collectFiles(inputs) {
  const out = [];
  for (const input of inputs) {
    const abs = resolve(input);
    const info = await stat(abs);
    if (info.isDirectory()) {
      const entries = await readdir(abs, { withFileTypes: true });
      for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        if ([".git", "node_modules", "dist", ".next", ".astro", "coverage"].includes(entry.name)) continue;
        const child = join(abs, entry.name);
        if (entry.isDirectory()) out.push(...(await collectFiles([child])));
        else if (SUPPORTED_EXT.has(extname(entry.name).toLowerCase())) out.push(child);
      }
    } else {
      out.push(abs);
    }
  }
  return out;
}

function isWaived(waivers, rule, match, file) {
  const normMatch = String(match || "").toLowerCase();
  return waivers.find((w) => {
    if (w.rule !== rule) return false;
    if (w.file && !file.replaceAll("\\", "/").endsWith(w.file.replaceAll("\\", "/"))) return false;
    if (w.match && String(w.match).toLowerCase() !== normMatch) return false;
    return true;
  });
}

export function lintText(raw, { file = "<stdin>", ext = ".html", year = new Date().getFullYear(), waivers = [] } = {}) {
  const visible = extractVisibleText(raw, ext);
  const findings = [];
  const appliedWaivers = [];

  const record = (level, rule, match, message) => {
    const waiver = isWaived(waivers, rule, match, file);
    if (waiver) {
      appliedWaivers.push({ file, rule, match, reason: waiver.reason || "waived" });
      return;
    }
    findings.push({ file, level, rule, match, message });
  };

  for (const p of RESIDUE_PATTERNS) {
    for (const m of visible.matchAll(p.re)) record("FAIL", p.id, m[0], p.msg);
  }
  for (const p of INTERNAL_LEAK_PATTERNS) {
    for (const m of visible.matchAll(p.re)) record("FAIL", p.id, m[0], p.msg);
  }
  if (ext === ".html" || ext === ".htm" || ext === ".jsx" || ext === ".tsx" || ext === ".vue" || ext === ".svelte" || ext === ".astro") {
    for (const m of raw.matchAll(VAGUE_CTA_RE)) {
      record("FAIL", "vague-cta", m[0].replace(/<[^>]+>/g, "").trim(), "Vague button or link label; state the concrete action or destination");
    }
  }
  for (const m of visible.matchAll(DEFAULT_CAST_RE)) {
    record("FAIL", "default-cast", m[0], "Overused LLM default-cast placeholder name or company");
  }
  for (const m of visible.matchAll(INVENTED_SPECIFIC_RE)) {
    record("WARN", "invented-specific", m[0], "Possible invented decorative specificity; verify it comes from the brief");
  }

  // Stale copyright year check
  for (const m of visible.matchAll(/(?:©|&copy;|copyright)\s*(?:20\d{2}\s*[-–]\s*)?(20\d{2})\b/gi)) {
    const foundYear = Number(m[1]);
    if (foundYear < year) {
      record("FAIL", "stale-year", m[0], `Stale copyright year ${foundYear} (expected ${year})`);
    }
  }

  // Em dash check (Vinci persona forbids em dashes in authored interface microcopy)
  const emDashes = visible.match(/\u2014/g) || [];
  if (emDashes.length > 0) {
    record("WARN", "em-dash", `${emDashes.length} em dash(es)`, "Em dashes found in copy; prefer commas, colons, semicolons, or short sentences");
  }

  // 1st-gen slop words and stock phrases
  const slopHits = [];
  for (const word of SLOP_WORDS) {
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
    const hits = visible.match(re);
    if (hits) slopHits.push(...hits.map((h) => h.toLowerCase()));
  }
  if (slopHits.length >= 2) {
    const unique = [...new Set(slopHits)].slice(0, 6).join(", ");
    record("FAIL", "slop-cluster", unique, `${slopHits.length} AI hype/slop terms found (${unique}); replace with concrete facts`);
  } else if (slopHits.length === 1) {
    record("WARN", "slop-word", slopHits[0], `Generic hype term "${slopHits[0]}"; verify it is literal to the domain`);
  }

  const lower = visible.toLowerCase();
  for (const phrase of STOCK_PHRASES) {
    if (lower.includes(phrase)) {
      record("FAIL", "stock-phrase", phrase, `Stock marketing cliché "${phrase}"`);
    }
  }

  // 2nd-gen virtue words cluster
  const virtueHits = [];
  for (const word of VIRTUE_WORDS) {
    const re = new RegExp(`\\b${word}\\b`, "gi");
    const hits = visible.match(re);
    if (hits) virtueHits.push(...hits.map((h) => h.toLowerCase()));
  }
  if (virtueHits.length >= 2) {
    const unique = [...new Set(virtueHits)].slice(0, 6).join(", ");
    record("WARN", "virtue-cluster", unique, `${virtueHits.length} self-applied virtue adjectives (${unique}); show through concrete facts instead`);
  }

  for (const m of visible.matchAll(TIMID_QUALIFIER_RE)) {
    record("WARN", "timid-qualifier", m[0], `Timid qualifier "${m[0]}"; state the result directly`);
  }
  const negationHits = [...visible.matchAll(NEGATION_RUN_RE)];
  if (negationHits.length >= 2) {
    record("WARN", "negation-run", negationHits.map((m) => m[0]).join(" | "), `${negationHits.length} "No X, no Y" negation runs; cap at one verifiable refusal`);
  }
  const contrastHits = [...visible.matchAll(CONTRAST_SUB_RE)];
  if (contrastHits.length >= 3) {
    record("WARN", "contrast-substitute", `${contrastHits.length} contrast frames`, "Repeated 'rather than / instead of / without the' frames; state positive facts directly");
  }
  const arrowButtons = [...raw.matchAll(/<(?:a|button)\b[^>]*>[^<]*\u2192\s*<\/(?:a|button)>/gi)];
  if (arrowButtons.length >= 3) {
    record("WARN", "cta-arrow-spam", `${arrowButtons.length} links/buttons with →`, "Arrow appended to 3+ links/buttons (common AI template tell)");
  }
  const separatorJoins = countSeparatorJoins(raw, ext);
  if (separatorJoins > 0) {
    record("WARN", "separator-join", `${separatorJoins} separator(s)`, "Words joined with a dot, bullet, or pipe; use spacing, columns, or a sentence instead");
  }

  return { findings, appliedWaivers };
}

function parseArgs(argv) {
  const inputs = [];
  let waiversPath = null;
  let asJson = false;
  let year = new Date().getFullYear();

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") asJson = true;
    else if (arg === "--waivers") waiversPath = argv[++i];
    else if (arg === "--year") year = Number(argv[++i]);
    else if (arg === "-h" || arg === "--help") {
      process.stdout.write("Usage: node copy-lint.mjs <file-or-dir...> [--waivers <json>] [--year YYYY] [--json]\n");
      process.exit(0);
    } else if (arg.startsWith("--")) {
      process.stderr.write(`copy-lint: unknown flag ${arg}\n`);
      process.exit(2);
    } else {
      inputs.push(arg);
    }
  }
  if (inputs.length === 0) {
    process.stderr.write("copy-lint: pass at least one file or directory\n");
    process.exit(2);
  }
  return { inputs, waiversPath, asJson, year };
}

async function main() {
  const { inputs, waiversPath, asJson, year } = parseArgs(process.argv.slice(2));
  let waivers = [];
  if (waiversPath) {
    const parsed = JSON.parse(await readFile(resolve(waiversPath), "utf8"));
    waivers = Array.isArray(parsed) ? parsed : (parsed.waivers ?? []);
  }
  const files = await collectFiles(inputs);
  const allFindings = [];
  const allWaivers = [];

  for (const file of files) {
    const raw = await readFile(file, "utf8");
    const { findings, appliedWaivers } = lintText(raw, { file, ext: extname(file).toLowerCase(), year, waivers });
    allFindings.push(...findings);
    allWaivers.push(...appliedWaivers);
  }

  const failCount = allFindings.filter((f) => f.level === "FAIL").length;
  const warnCount = allFindings.filter((f) => f.level === "WARN").length;

  if (asJson) {
    process.stdout.write(`${JSON.stringify({ filesChecked: files.length, failCount, warnCount, findings: allFindings, waivers: allWaivers }, null, 2)}\n`);
  } else {
    for (const f of allFindings) {
      process.stdout.write(`${f.level.padEnd(4)} [${f.rule}] ${f.file}: ${f.message} (${f.match})\n`);
    }
    for (const w of allWaivers) {
      process.stdout.write(`WAIVED [${w.rule}] ${w.file}: ${w.match} (${w.reason})\n`);
    }
    process.stdout.write(`copy-lint: checked ${files.length} file(s), ${failCount} FAIL, ${warnCount} WARN, ${allWaivers.length} WAIVED\n`);
  }

  process.exitCode = failCount > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    process.stderr.write(`copy-lint: ${err.message}\n`);
    process.exit(2);
  });
}
