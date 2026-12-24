import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const LYRA_DIR = path.resolve(ROOT, "..");
const DIST_DIR = path.join(ROOT, "dist");

const errors = [];
const checks = [];

function assert(cond, label, detail = "") {
  if (cond) checks.push(`[OK] ${label}`);
  else errors.push(`[FAIL] ${label}${detail ? ` — ${detail}` : ""}`);
}

function walkFiles(dirPath, exts) {
  if (!fs.existsSync(dirPath)) return [];
  const out = [];
  for (const e of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, e.name);
    if (e.isDirectory()) out.push(...walkFiles(full, exts));
    else if (e.isFile() && exts.some((ext) => e.name.endsWith(ext))) out.push(full);
  }
  return out.sort();
}

// 1. Required dist artifacts
const requiredArtifacts = [
  "index.html",
  "index.md",
  "about/index.html",
  "about.md",
  "works/fireworks-1999/index.html",
  "works/fireworks-1999.md",
  "works/still-2008/index.html",
  "works/still-2008.md",
  "works/morse-2009/index.html",
  "works/morse-2009.md",
  "works/redline-2011/index.html",
  "works/redline-2011.md",
  "llms.txt",
  "llms-full.txt",
  "catalog.json",
  "sitemap.xml",
  "robots.txt",
  "404.html",
  "og-cover.jpg",
  "favicon.svg",
  "manifest.webmanifest",
  "media/redline-2011-reel.mp4",
  "media/redline-2011-poster.webp",
  "media/redline-2011-poster.avif",
  "media/redline-2011-preview.mp3",
  "media/fireworks-1999-reel.mp4",
  "media/fireworks-1999-poster.webp",
  "media/fireworks-1999-poster.avif",
  "media/still-2008-reel.mp4",
  "media/still-2008-poster.webp",
  "media/still-2008-poster.avif",
  "media/still-2008-preview.mp3",
  "media/morse-2009-reel.mp4",
  "media/morse-2009-poster.webp",
  "media/morse-2009-poster.avif",
];
for (const rel of requiredArtifacts) {
  assert(fs.existsSync(path.join(DIST_DIR, rel)), `artifact exists: dist/${rel}`);
}

// 1b. Showcase media size budgets
for (const reelRel of [
  "media/redline-2011-reel.mp4",
  "media/fireworks-1999-reel.mp4",
  "media/still-2008-reel.mp4",
  "media/morse-2009-reel.mp4",
]) {
  const full = path.join(DIST_DIR, reelRel);
  if (fs.existsSync(full)) {
    const size = fs.statSync(full).size;
    assert(size <= 5.0 * 1024 * 1024, `reel size <= 5.0MB: ${reelRel} (${(size / 1024).toFixed(1)}KB)`);
  }
}
for (const audioRel of ["media/redline-2011-preview.mp3", "media/still-2008-preview.mp3"]) {
  const full = path.join(DIST_DIR, audioRel);
  if (fs.existsSync(full)) {
    const size = fs.statSync(full).size;
    assert(size <= 250 * 1024, `audio preview <= 250KB: ${audioRel} (${(size / 1024).toFixed(1)}KB)`);
  }
}

// 1c. Canonical 960h dual-format showcase sprites (AVIF + WebP)
const showcaseSprites = [
  "redline-2011/sprite-lin_padded_weary",
  "redline-2011/sprite-lu_2011_tense",
  "redline-2011/sprite-zhou_trench_neutral",
  "redline-2011/sprite-ahui_vest_cam",
  "fireworks-1999/sprite-baicai_winter_smile",
  "fireworks-1999/sprite-baicai_uniform_smile",
  "fireworks-1999/sprite-teacher_lin_autumn_warm",
  "fireworks-1999/sprite-laosi_dorm_grin",
  "fireworks-1999/sprite-candy_cool_smile",
  "still-2008/sprite-her_2005_autumn_smile",
  "still-2008/sprite-laoda_casual_bro",
  "still-2008/sprite-chen_football_grin",
  "morse-2009/sprite-her_gentle",
];
for (const base of showcaseSprites) {
  const avifPath = path.join(DIST_DIR, "images/showcase", `${base}.avif`);
  const webpPath = path.join(DIST_DIR, "images/showcase", `${base}.webp`);
  assert(fs.existsSync(avifPath), `sprite avif exists: ${base}.avif`);
  assert(fs.existsSync(webpPath), `sprite webp exists: ${base}.webp`);
  if (fs.existsSync(avifPath)) {
    const size = fs.statSync(avifPath).size;
    assert(size <= 95 * 1024, `sprite avif <= 95KB: ${base}.avif (${(size / 1024).toFixed(1)}KB)`);
  }
}

// 2. Content-hashed font assets, size caps, stale-file hygiene, and preload/@font-face parity
function sha256Short(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex").slice(0, 8);
}

const fontManifestSrc = fs.readFileSync(path.join(ROOT, "src/data/fonts.generated.ts"), "utf8");
const fontAssets = {};
for (const m of fontManifestSrc.matchAll(/\b(home|regular|bold):\s*"([^"]+)"/g)) {
  fontAssets[m[1]] = m[2];
}
const fontCaps = [
  ["home", 45 * 1024],
  ["regular", 160 * 1024],
  ["bold", 160 * 1024],
];
for (const [key, capBytes] of fontCaps) {
  const urlPath = fontAssets[key] ?? "";
  const match = urlPath.match(new RegExp(`^/fonts/lyra-serif-${key}\\.([0-9a-f]{8})\\.woff2$`));
  assert(Boolean(match), `FONT_ASSETS.${key} uses hashed filename`, urlPath);
  if (match) {
    const full = path.join(DIST_DIR, urlPath.slice(1));
    assert(fs.existsSync(full), `hashed font exists: dist${urlPath}`);
    if (fs.existsSync(full)) {
      const actualHash = sha256Short(full);
      assert(actualHash === match[1], `hashed font sha256 matches filename: ${urlPath}`, `actual=${actualHash}`);
      const size = fs.statSync(full).size;
      assert(size <= capBytes, `font size <= ${(capBytes / 1024).toFixed(0)}KB: ${urlPath} (${(size / 1024).toFixed(1)}KB)`);
    }
  }
}
const distFontFiles = fs.existsSync(path.join(DIST_DIR, "fonts"))
  ? fs.readdirSync(path.join(DIST_DIR, "fonts")).filter((f) => f.endsWith(".woff2"))
  : [];
assert(
  distFontFiles.length === 3,
  "dist/fonts contains exactly 3 .woff2 files (no stale unhashed/old-hash fonts)",
  JSON.stringify(distFontFiles)
);
const homeHtml = fs.readFileSync(path.join(DIST_DIR, "index.html"), "utf8");
const preloadFontMatch = homeHtml.match(/<link[^>]*rel="preload"[^>]*as="font"[^>]*>/i);
const preloadHrefMatch = preloadFontMatch?.[0].match(/href="([^"]+)"/i);
const preloadHref = preloadHrefMatch?.[1] ?? "";
assert(
  preloadHref === fontAssets.home,
  "dist/index.html font preload href equals FONT_ASSETS.home",
  `preload=${preloadHref} manifest=${fontAssets.home}`
);
assert(
  fontAssets.home ? homeHtml.includes(`url(${fontAssets.home})`) || homeHtml.includes(`url("${fontAssets.home}")`) : false,
  "dist/index.html inlined @font-face references FONT_ASSETS.home",
  fontAssets.home
);

// 2b. /media/* version manifest integrity and HTML ?v=<hash8> verification
const mediaVersionsSrc = fs.readFileSync(path.join(ROOT, "src/data/media-versions.generated.ts"), "utf8");
const mediaVersions = {};
for (const m of mediaVersionsSrc.matchAll(/"(\/media\/[^"]+)":\s*"([0-9a-f]{8})"/g)) {
  mediaVersions[m[1]] = m[2];
}
const publicMediaFiles = fs
  .readdirSync(path.join(ROOT, "public/media"), { withFileTypes: true })
  .filter((e) => e.isFile() && !e.name.startsWith("."))
  .map((e) => e.name)
  .sort();
for (const name of publicMediaFiles) {
  const key = `/media/${name}`;
  const declared = mediaVersions[key];
  assert(Boolean(declared), `MEDIA_VERSIONS contains ${key}`);
  const distFile = path.join(DIST_DIR, "media", name);
  if (declared && fs.existsSync(distFile)) {
    const actual = sha256Short(distFile);
    assert(actual === declared, `MEDIA_VERSIONS sha256 matches dist${key}`, `declared=${declared} actual=${actual}`);
  }
}
for (const [slug, hasAudio] of [
  ["redline-2011", true],
  ["fireworks-1999", false],
  ["still-2008", true],
  ["morse-2009", false],
]) {
  const workHtml = fs.readFileSync(path.join(DIST_DIR, "works", slug, "index.html"), "utf8");
  const expectedMedia = [
    `/media/${slug}-reel.mp4`,
    `/media/${slug}-poster.avif`,
    `/media/${slug}-poster.webp`,
    ...(hasAudio ? [`/media/${slug}-preview.mp3`] : []),
  ];
  for (const mediaPath of expectedMedia) {
    const hash = mediaVersions[mediaPath];
    const versioned = hash ? `${mediaPath}?v=${hash}` : mediaPath;
    assert(
      workHtml.includes(versioned),
      `works/${slug}/index.html references versioned ${versioned}`
    );
  }
}

// 3. Cross-repo factual consistency against sibling works (skipped cleanly in single-repo CI)
const catalog = JSON.parse(fs.readFileSync(path.join(DIST_DIR, "catalog.json"), "utf8"));
const bySlug = Object.fromEntries(catalog.works.map((w) => [w.slug, w]));

const hasSiblingRepos =
  fs.existsSync(path.join(LYRA_DIR, "fireworks-1999", "public", "assets", "cg")) &&
  fs.existsSync(path.join(LYRA_DIR, "still-2008", "public", "assets", "cg")) &&
  fs.existsSync(path.join(LYRA_DIR, "redline-2011", "public", "assets", "cg"));

if (hasSiblingRepos) {
  // fireworks-1999
  const fwCgFiles = fs.readdirSync(path.join(LYRA_DIR, "fireworks-1999/public/assets/cg")).filter((f) => f.endsWith(".webp")).length;
  const fwBgFiles = fs.readdirSync(path.join(LYRA_DIR, "fireworks-1999/public/assets/bg")).filter((f) => f.endsWith(".webp")).length;
  const fwStorage = fs.readFileSync(path.join(LYRA_DIR, "fireworks-1999/src/engine/storage.ts"), "utf8");
  assert(bySlug["fireworks-1999"].metrics.cgCount === fwCgFiles, `fireworks-1999 cgCount === ${fwCgFiles}`);
  assert(bySlug["fireworks-1999"].metrics.bgCount === fwBgFiles, `fireworks-1999 bgCount === ${fwBgFiles}`);
  for (const k of ["fireworks1999_saves_v1", "fireworks1999_cgs_v1", "fireworks1999_endings_v1", "fireworks1999_unlocked_chapters_v1"]) {
    assert(fwStorage.includes(`"${k}"`), `fireworks-1999 storage key verified: ${k}`);
  }

  // still-2008
  const stCgFiles = fs.readdirSync(path.join(LYRA_DIR, "still-2008/public/assets/cg")).filter((f) => f.endsWith(".webp")).length;
  const stBgFiles = fs.readdirSync(path.join(LYRA_DIR, "still-2008/public/assets/bg")).filter((f) => f.endsWith(".webp")).length;
  const stStorage = fs.readFileSync(path.join(LYRA_DIR, "still-2008/src/engine/storage.ts"), "utf8");
  const stVn = fs.readFileSync(path.join(LYRA_DIR, "still-2008/src/types/vn.ts"), "utf8");
  const stPropMatches = stVn.slice(stVn.indexOf("PROP_CATALOG"), stVn.indexOf("CG_LIST")).match(/^\s{2}[a-z0-9_]+:\s*\{/gm) ?? [];
  assert(bySlug["still-2008"].metrics.cgCount === stCgFiles, `still-2008 cgCount === ${stCgFiles}`);
  assert(bySlug["still-2008"].metrics.bgCount === stBgFiles, `still-2008 bgCount === ${stBgFiles}`);
  assert(bySlug["still-2008"].metrics.propsCount === stPropMatches.length, `still-2008 propsCount === ${stPropMatches.length}`);
  for (const k of ["still_2008_progress_v1", "still_2008_auto_v1", "still_2008_slots_v1"]) {
    assert(stStorage.includes(`"${k}"`), `still-2008 storage key verified: ${k}`);
  }

  // redline-2011
  const rlCgFiles = fs.readdirSync(path.join(LYRA_DIR, "redline-2011/public/assets/cg")).filter((f) => f.endsWith(".webp")).length;
  const rlBgFiles = fs.readdirSync(path.join(LYRA_DIR, "redline-2011/public/assets/bg")).filter((f) => f.endsWith(".webp")).length;
  const rlStorage = fs.readFileSync(path.join(LYRA_DIR, "redline-2011/src/engine/storage.ts"), "utf8");
  assert(bySlug["redline-2011"].metrics.cgCount === rlCgFiles, `redline-2011 cgCount === ${rlCgFiles}`);
  assert(bySlug["redline-2011"].metrics.bgCount === rlBgFiles, `redline-2011 bgCount === ${rlBgFiles}`);
  for (const k of ["redline_2011_progress_v1", "redline_2011_auto_v1", "redline_2011_slots_v1"]) {
    assert(rlStorage.includes(`"${k}"`), `redline-2011 storage key verified: ${k}`);
  }
  // morse-2009
  const mrCgFiles = fs.readdirSync(path.join(LYRA_DIR, "morse-2009/public/assets/cg")).filter((f) => f.endsWith(".webp")).length;
  const mrBgFiles = fs.readdirSync(path.join(LYRA_DIR, "morse-2009/public/assets/bg")).filter((f) => f.endsWith(".webp")).length;
  const mrStorage = fs.readFileSync(path.join(LYRA_DIR, "morse-2009/src/engine/storage.ts"), "utf8");
  assert(bySlug["morse-2009"].metrics.cgCount === mrCgFiles, `morse-2009 cgCount === ${mrCgFiles}`);
  assert(bySlug["morse-2009"].metrics.bgCount === mrBgFiles, `morse-2009 bgCount === ${mrBgFiles}`);
  for (const k of ["morse_2009_save_v2", "morse_2009_save_v1"]) {
    assert(mrStorage.includes(`"${k}"`), `morse-2009 storage key verified: ${k}`);
  }
} else if (process.env.CI === "true") {
  console.log("[verify:facts] CI single-repo mode: skipping sibling repo disk cross-check.");
} else {
  assert(false, "sibling repos present for local cross-repo fact check", LYRA_DIR);
}

// morse-2009 must be published with canonical playUrl
assert(
  bySlug["morse-2009"].status === "published" &&
    bySlug["morse-2009"].playUrl === "https://lyra.yaology.com/morse-2009/",
  "morse-2009 marked published with canonical playUrl"
);

// 4. Anti-spoiler, anti-scope-leak, and anti-AI-cliche scan across all built text files
const textFiles = walkFiles(DIST_DIR, [".html", ".md", ".txt", ".json", ".xml"]);
const bannedPatterns = [
  { re: /I\s+LOVE\s+YOU\s+TOO/i, label: "morse-2009 final plaintext spoiler" },
  { re: /我也爱你/, label: "morse-2009 Chinese plaintext spoiler" },
  { re: /GZGTGOGXNCS/i, label: "morse-2009 Layer 2 cipher spoiler" },
  { re: /OOTUOYEVOLI/i, label: "morse-2009 Layer 4 cipher spoiler" },
  { re: /OTOEOIOUYVL/i, label: "morse-2009 Layer 3 cipher spoiler" },
  { re: /4194418141634192622374/, label: "morse-2009 Layer 1 cipher spoiler" },
  { re: /鬼镖/, label: "excluded planned work 鬼镖边账 leaked" },
  { re: /游戏厅秘籍|秘籍生效/, label: "fireworks-1999 cheat code leaked" },
  { re: /宿命感|破防|双向奔赴|灵魂共振|全世界都安静了|闭环赋能|极致体验|沉浸式拉满/, label: "banned AI cliche phrase" },
  { re: /fonts\.googleapis\.com|fonts\.gstatic\.com/, label: "external Google Fonts CDN leak" },
];
for (const file of textFiles) {
  const rel = path.relative(DIST_DIR, file);
  const content = fs.readFileSync(file, "utf8");
  for (const rule of bannedPatterns) {
    assert(!rule.re.test(content), `clean (${rule.label}): ${rel}`);
  }
}

// 5. Read-only localStorage audit on source scripts
const bookmarkSrc = fs.readFileSync(path.join(ROOT, "src/scripts/bookmarks.ts"), "utf8");
assert(
  !/localStorage\.(setItem|removeItem|clear)\s*\(/.test(bookmarkSrc),
  "bookmarks.ts is strictly read-only (no setItem/removeItem/clear)"
);

// 6. Validate all JSON-LD blocks in dist HTML
const htmlFiles = walkFiles(DIST_DIR, [".html"]).filter((f) => !f.endsWith("404.html"));
let jsonLdCount = 0;
for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, "utf8");
  const matches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert(matches.length >= 1, `JSON-LD present in ${rel}`);
  for (const m of matches) {
    try {
      const parsed = JSON.parse(m[1]);
      assert(parsed["@context"] === "https://schema.org" && Array.isArray(parsed["@graph"]), `valid @graph schema in ${rel}`);
      if (rel.startsWith("works/")) {
        const hasFaq = parsed["@graph"].some((node) => node["@type"] === "FAQPage");
        assert(!hasFaq, `no hidden FAQPage JSON-LD in ${rel}`);
      } else if (rel === "about/index.html") {
        const hasFaq = parsed["@graph"].some((node) => node["@type"] === "FAQPage");
        assert(hasFaq, "about/index.html retains FAQPage JSON-LD");
      }
      jsonLdCount++;
    } catch (err) {
      assert(false, `valid JSON-LD parse in ${rel}`, String(err));
    }
  }
}

// 6b. Markdown mirrors retain full specs & FAQs for AI retrieval
for (const slug of ["redline-2011", "fireworks-1999", "still-2008", "morse-2009"]) {
  const mdPath = path.join(DIST_DIR, "works", `${slug}.md`);
  const md = fs.readFileSync(mdPath, "utf8");
  assert(md.includes("## 作品档案规格"), `markdown mirror keeps specs: works/${slug}.md`);
  assert(md.includes("## 常见问题"), `markdown mirror keeps FAQs: works/${slug}.md`);
}

// 7. Validate llms.txt strict structure (1 H1, blockquote immediately after, H2 sections)
const llmsTxt = fs.readFileSync(path.join(DIST_DIR, "llms.txt"), "utf8");
const h1Matches = llmsTxt.match(/^# .+$/gm) ?? [];
const h2Matches = llmsTxt.match(/^## .+$/gm) ?? [];
assert(h1Matches.length === 1, "llms.txt has exactly 1 H1");
assert(/^# .+\n\n> .+/m.test(llmsTxt), "llms.txt has blockquote summary after H1");
assert(h2Matches.length >= 2, "llms.txt has categorized H2 sections");

// 8. Validate robots.txt & sitemap.xml
const robots = fs.readFileSync(path.join(DIST_DIR, "robots.txt"), "utf8");
for (const bot of ["OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Baiduspider", "Bytespider", "Google-Extended"]) {
  assert(robots.includes(`User-agent: ${bot}`), `robots.txt explicitly allows ${bot}`);
}
const sitemap = fs.readFileSync(path.join(DIST_DIR, "sitemap.xml"), "utf8");
assert(sitemap.includes("https://lyra.yaology.com/fireworks-1999/"), "sitemap includes fireworks-1999");
assert(sitemap.includes("https://lyra.yaology.com/7-still/"), "sitemap includes still-2008");
assert(sitemap.includes("https://lyra.yaology.com/redline-2011/"), "sitemap includes redline-2011");
assert(sitemap.includes("https://lyra.yaology.com/morse-2009/"), "sitemap includes published morse-2009 play URL");
assert(sitemap.includes("https://lyra.yaology.com/works/morse-2009/"), "sitemap includes morse-2009 dossier URL");

if (errors.length > 0) {
  console.error(`\n[verify:facts] FAIL (${errors.length} errors, ${checks.length} passed):`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log(`[verify:facts] PASS (${checks.length} checks passed, ${jsonLdCount} JSON-LD graphs verified, 0 errors)`);
