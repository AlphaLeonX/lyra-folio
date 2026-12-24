import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const LYRA_DIR = path.resolve(ROOT, "..");
const require = createRequire(import.meta.url);
const subsetFont = require(path.join(LYRA_DIR, "redline-2011", "node_modules", "subset-font"));

const SRC_FONTS_DIR = path.join(LYRA_DIR, "redline-2011", "assets-raw", "fonts");
const OUT_DIR = path.join(ROOT, "public", "fonts");
const OUT_CSS = path.join(ROOT, "src", "styles", "fonts.generated.css");
const OUT_TS = path.join(ROOT, "src", "data", "fonts.generated.ts");
const MAX_HOME_BYTES = 45 * 1024;
const MAX_FONT_BYTES = 160 * 1024;

fs.mkdirSync(OUT_DIR, { recursive: true });

function walk(dirPath, exts) {
  if (!fs.existsSync(dirPath)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, exts));
    else if (entry.isFile() && exts.some((e) => entry.name.endsWith(e))) results.push(full);
  }
  return results.sort();
}

function isSupportedGlyphChar(ch) {
  const code = ch.codePointAt(0) ?? 0;
  return (
    (code >= 0x4e00 && code <= 0x9fff) ||
    (code >= 0x3000 && code <= 0x303f) ||
    (code >= 0xff00 && code <= 0xffef) ||
    code === 0x2014 ||
    code === 0x2013 ||
    code === 0x201c ||
    code === 0x201d ||
    code === 0x2018 ||
    code === 0x2019 ||
    code === 0x2026 ||
    code === 0x00b7
  );
}

function toUnicodeRange(charStr) {
  const codes = [...new Set([...charStr].map((c) => c.codePointAt(0) ?? 0))]
    .filter((c) => c > 0)
    .sort((a, b) => a - b);
  const ranges = [];
  let i = 0;
  while (i < codes.length) {
    let start = codes[i];
    let end = start;
    while (i + 1 < codes.length && codes[i + 1] === end + 1) {
      i++;
      end = codes[i];
    }
    const hexStart = start.toString(16).toUpperCase();
    const hexEnd = end.toString(16).toUpperCase();
    ranges.push(start === end ? `U+${hexStart}` : `U+${hexStart}-${hexEnd}`);
    i++;
  }
  return ranges.join(", ");
}

function asciiPrintable() {
  let out = "";
  for (let c = 0x20; c <= 0x7e; c++) out += String.fromCharCode(c);
  return out;
}

const ASCII_ALL = asciiPrintable();
const catalogSrc = fs.readFileSync(path.join(ROOT, "src", "data", "catalog.ts"), "utf8");
const sourceFiles = walk(path.join(ROOT, "src"), [".ts", ".astro"]);

// 1. Tier-1 Home font (weight 400): strictly "LYRA " + exact 4 work titles displayed in serif on /
const homeChars = new Set([..." LYRA"]);
const workTitleMatches = [...catalogSrc.matchAll(/^\s{4}title:\s*"([^"]+)"/gm)].map((m) => m[1]);
for (const title of workTitleMatches) {
  for (const ch of title) {
    if (isSupportedGlyphChar(ch)) homeChars.add(ch);
  }
}
const homeText = [...homeChars].join("");

// 2. Tier-2 Inner regular font (weight 400): strictly DISJOINT from homeChars (remaining ASCII + inner serif chars)
const innerRegChars = new Set();
for (const ch of ASCII_ALL) {
  if (!homeChars.has(ch)) innerRegChars.add(ch);
}
const innerRegBlocks = [];
for (const f of sourceFiles) {
  const content = fs.readFileSync(f, "utf8");
  for (const m of content.matchAll(/(?:epigraph|shortTitle|tagline)\s*:\s*"([^"]+)"/g)) {
    innerRegBlocks.push(m[1]);
  }
  for (const m of content.matchAll(/<(?:h1|h2)[^>]*>([\s\S]*?)<\/(?:h1|h2)>/g)) {
    innerRegBlocks.push(m[1].replace(/<[^>]+>/g, " "));
  }
}
innerRegBlocks.push("天琴座关于作品总览未找到该页面");
for (const ch of innerRegBlocks.join(" ")) {
  if (isSupportedGlyphChar(ch) && !homeChars.has(ch)) {
    innerRegChars.add(ch);
  }
}
const innerRegText = [...innerRegChars].join("");

// 3. Bold font (weight 700): ASCII + inner-page serif headings/titles (never downloaded on /)
const boldChars = new Set([...ASCII_ALL]);
const boldBlocks = [...workTitleMatches];
for (const f of sourceFiles) {
  const content = fs.readFileSync(f, "utf8");
  if (!f.endsWith("catalog.ts")) {
    for (const m of content.matchAll(/\b(?:title|rosterTitle|name)\s*:\s*"([^"]+)"/g)) {
      boldBlocks.push(m[1]);
    }
  }
  for (const m of content.matchAll(/\bshortTitle\s*:\s*"([^"]+)"/g)) {
    boldBlocks.push(m[1]);
  }
  for (const m of content.matchAll(/<(?:h1|h2)[^>]*>([\s\S]*?)<\/(?:h1|h2)>/g)) {
    boldBlocks.push(m[1].replace(/<[^>]+>/g, " "));
  }
}
boldBlocks.push(
  "天琴座关于作品总览对照表创作原则与隐私承诺常见问题未找到该页面"
);
for (const ch of boldBlocks.join(" ")) {
  if (isSupportedGlyphChar(ch)) boldChars.add(ch);
}
const boldText = [...boldChars].join("");

const jobs = [
  {
    key: "home",
    prefix: "lyra-serif-home",
    src: path.join(SRC_FONTS_DIR, "NotoSerifCJKsc-Regular.otf"),
    text: homeText,
    label: "home-regular",
    maxBytes: MAX_HOME_BYTES,
  },
  {
    key: "regular",
    prefix: "lyra-serif-regular",
    src: path.join(SRC_FONTS_DIR, "NotoSerifCJKsc-Regular.otf"),
    text: innerRegText,
    label: "inner-regular",
    maxBytes: MAX_FONT_BYTES,
  },
  {
    key: "bold",
    prefix: "lyra-serif-bold",
    src: path.join(SRC_FONTS_DIR, "NotoSerifCJKsc-Bold.otf"),
    text: boldText,
    label: "inner-bold",
    maxBytes: MAX_FONT_BYTES,
  },
];

const built = {};

for (const job of jobs) {
  const familyPattern = new RegExp(`^${job.prefix}(?:\\.[0-9a-f]{8})?\\.woff2$`);
  if (!fs.existsSync(job.src)) {
    const existing = fs
      .readdirSync(OUT_DIR)
      .filter((name) => familyPattern.test(name))
      .sort();
    if (existing.length > 0) {
      built[job.key] = existing[existing.length - 1];
      console.log(`[fonts] raw source missing, keeping existing ${built[job.key]}`);
      continue;
    }
    throw new Error(`Missing raw font source: ${job.src}`);
  }
  const inputBuf = fs.readFileSync(job.src);
  const outBuf = await subsetFont(inputBuf, job.text, { targetFormat: "woff2" });
  const hash = crypto.createHash("sha256").update(outBuf).digest("hex").slice(0, 8);
  const fileName = `${job.prefix}.${hash}.woff2`;
  const sizeKb = (outBuf.byteLength / 1024).toFixed(1);
  if (outBuf.byteLength > job.maxBytes) {
    throw new Error(
      `Font subset exceeds ${(job.maxBytes / 1024).toFixed(0)}KB cap: ${fileName} is ${sizeKb}KB`
    );
  }
  for (const name of fs.readdirSync(OUT_DIR)) {
    if (familyPattern.test(name) && name !== fileName) {
      fs.unlinkSync(path.join(OUT_DIR, name));
      console.log(`[fonts] removed stale ${name}`);
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, fileName), outBuf);
  built[job.key] = fileName;
  console.log(`[fonts] ${job.label}: ${job.text.length} glyphs -> ${sizeKb}KB (${fileName})`);
}

const css = `/* Auto-generated by scripts/build-fonts.mjs — disjoint unicode-range tiers */
@font-face {
  font-family: "Lyra Serif";
  src: url("/fonts/${built.home}") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: ${toUnicodeRange(homeText)};
}

@font-face {
  font-family: "Lyra Serif";
  src: url("/fonts/${built.regular}") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: ${toUnicodeRange(innerRegText)};
}

@font-face {
  font-family: "Lyra Serif";
  src: url("/fonts/${built.bold}") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
  unicode-range: ${toUnicodeRange(boldText)};
}
`;
fs.writeFileSync(OUT_CSS, css, "utf8");
console.log(`[fonts] wrote ${path.relative(ROOT, OUT_CSS)}`);

const ts = `// Auto-generated by scripts/build-fonts.mjs — content-hashed font filenames
export const FONT_ASSETS = {
  home: "/fonts/${built.home}",
  regular: "/fonts/${built.regular}",
  bold: "/fonts/${built.bold}",
} as const;
`;
fs.writeFileSync(OUT_TS, ts, "utf8");
console.log(`[fonts] wrote ${path.relative(ROOT, OUT_TS)}`);
