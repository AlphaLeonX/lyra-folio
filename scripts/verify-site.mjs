import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);
function loadChromium() {
  const candidates = [
    process.env.PLAYWRIGHT_CORE_PATH,
    path.resolve(ROOT, "../../canopus/smoke/node_modules/playwright-core"),
    path.resolve(ROOT, "../../../vr/node_modules/playwright-core"),
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return require(p).chromium;
  }
  throw new Error("Could not find playwright-core. Set PLAYWRIGHT_CORE_PATH if needed.");
}
const chromium = loadChromium();

const DIST_DIR = path.join(ROOT, "dist");
const SCREENSHOT_DIR = process.env.LYRA_VERIFY_OUT ?? path.join(ROOT, "tmp", "verify");
const CHROME_PATH = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      let filePath = path.join(DIST_DIR, reqPath === "/" ? "index.html" : reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        res.end(fs.readFileSync(path.join(DIST_DIR, "404.html")));
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
      res.end(fs.readFileSync(filePath));
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const errors = [];
let checks = 0;
function assert(cond, label, detail = "") {
  if (cond) checks++;
  else errors.push(`[FAIL] ${label}${detail ? ` — ${detail}` : ""}`);
}

const SEED_SAVES = {
  fireworks1999_cgs_v1: JSON.stringify(["cg_church_ice", "cg_desk_handhold", "cg_fireworks_smile"]),
  fireworks1999_endings_v1: JSON.stringify(["true_end_fireworks"]),
  fireworks1999_saves_v1: JSON.stringify({ s1: { chapterId: "ch06", savedAt: "2026-12-10T00:00:00Z" } }),
  still_2008_progress_v1: JSON.stringify({ unlockedCgs: ["cg_first_sight_sunset", "cg_pizzahut_date_2005"], collectedProps: ["beckham_jersey_03"], completedChapters: ["ch01", "ch02"], endingReached: false }),
  still_2008_auto_v1: JSON.stringify({ chapterId: "ch03" }),
  redline_2011_progress_v1: JSON.stringify({ unlockedCgs: ["cg_ch01_netcafe_thread", "cg_ch02_desk_memo"], visitedChapters: ["ch01", "ch02"], completedChapters: ["ch01"], endingReached: false }),
  redline_2011_auto_v1: JSON.stringify({ chapterId: "ch02" }),
};

async function collectMobileMetrics(page) {
  return page.evaluate(() => {
    const interactive = [...document.querySelectorAll("a, button, summary")].filter((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== "none" && s.visibility !== "hidden" && parseFloat(s.opacity) > 0 && r.width > 0 && r.height > 0;
    });
    const smallTargets = interactive
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          text: (el.textContent || "").trim().slice(0, 24),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      })
      .filter((t) => t.w < 44 || t.h < 44);

    // Check cramped adjacent targets (< 8px gap)
    const boxes = interactive.map((el) => ({
      text: (el.textContent || "").trim().slice(0, 18),
      r: el.getBoundingClientRect(),
    }));
    const closePairs = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r;
        const b = boxes[j].r;
        const dx = Math.max(0, Math.max(b.left - a.right, a.left - b.right));
        const dy = Math.max(0, Math.max(b.top - a.bottom, a.top - b.bottom));
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 8 && (a.height < 48 || b.height < 48)) {
          closePairs.push(`${boxes[i].text} <-> ${boxes[j].text} (${Math.round(dist)}px)`);
        }
      }
    }

    const tinyTexts = [];
    for (const el of document.querySelectorAll("*")) {
      if (el.children.length === 0 && (el.textContent || "").trim()) {
        const s = getComputedStyle(el);
        const fsPx = parseFloat(s.fontSize);
        if (fsPx < 12 && s.display !== "none" && !el.classList.contains("sr-only")) {
          tinyTexts.push({ cls: el.className, fs: fsPx.toFixed(1), text: el.textContent.trim().slice(0, 20) });
        }
      }
    }

    const header = document.querySelector(".site-header")?.getBoundingClientRect();
    const firstImgEl = document.querySelector(".bezel-inner img");
    const firstImg = firstImgEl?.getBoundingClientRect();
    const firstCta = document.querySelector(".plate-actions .btn-primary")?.getBoundingClientRect();
    const tables = [...document.querySelectorAll(".table-wrapper")].map((w) => ({
      sw: w.scrollWidth,
      cw: w.clientWidth,
    }));

    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      headerH: header ? Math.round(header.height) : 0,
      smallTargets,
      closePairs,
      tinyTexts,
      firstImgBottom: firstImg ? Math.round(firstImg.bottom) : null,
      firstImgH: firstImg ? Math.round(firstImg.height) : null,
      firstImgSrc: firstImgEl?.currentSrc || "",
      firstImgNaturalW: firstImgEl?.naturalWidth || 0,
      firstCtaBottom: firstCta ? Math.round(firstCta.bottom) : null,
      tables,
    };
  });
}

const { server, baseUrl } = await startServer();
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  // 1. Desktop 1440x900 dark + light + volume switch + read-only bookmarks + theme-color persistence
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const consoleErrors = [];
    const failedReqs = [];
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    page.on("response", (r) => { if (r.status() >= 400) failedReqs.push(`${r.status()} ${r.url()}`); });

    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    await page.evaluate((seed) => {
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED_SAVES);
    await page.reload({ waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const overflow1440 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert(!overflow1440, "1440x900 zero horizontal overflow");

    const loadedFonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family));
    assert(loadedFonts.some((f) => f.includes("Lyra Serif")), "Lyra Serif webfont loaded", JSON.stringify(loadedFonts));

    const fwBm = await page.locator('[data-bookmark-slug="fireworks-1999"]').textContent();
    const stBm = await page.locator('[data-bookmark-slug="still-2008"]').textContent();
    const rlBm = await page.locator('[data-bookmark-slug="redline-2011"]').textContent();
    assert((fwBm || "").includes("已终幕 · 3/33 帧"), "fireworks-1999 bookmark hydrated", fwBm);
    assert((stBm || "").includes("读至第三幕 · 2/22 帧"), "still-2008 bookmark hydrated", stBm);
    assert((rlBm || "").includes("读至第二幕 · 2/8 帧"), "redline-2011 bookmark hydrated", rlBm);

    await page.mouse.move(10, 10);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-dark-home.png"), fullPage: true });

    // Switch to 2011 via keyboard navigation
    await page.locator('[data-select-trigger="fireworks-1999"]').focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(450);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const activeSlug = await page.locator("#chronicle-grid").getAttribute("data-active-slug");
    assert(activeSlug === "redline-2011", "keyboard ArrowDown switches active plate to redline-2011", activeSlug);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-dark-2011.png") });

    // Toggle to light (宣纸) theme and reload to verify theme & theme-color persistence
    await page.locator("#theme-toggle-btn").click();
    await page.waitForTimeout(250);
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === "light", "theme toggle switched to light");
    await page.reload({ waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === "light", "light theme persisted after reload");
    const themeColor = await page.evaluate(() => document.querySelector('meta[name="theme-color"]')?.getAttribute("content"));
    assert(themeColor === "#fbfbfa", "theme-color meta updated to #fbfbfa on light reload", themeColor);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.mouse.move(10, 10);
    await page.waitForTimeout(250);
    const desktopCtaBottom = await page.evaluate(() =>
      Math.round(document.querySelector('[data-volume-entry="fireworks-1999"] .btn-primary')?.getBoundingClientRect().bottom || 0)
    );
    assert(desktopCtaBottom > 0 && desktopCtaBottom <= 900, "1440x900 desktop first CTA fits above fold", `${desktopCtaBottom}px`);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-light-home.png") });

    // Verify all seeded work localStorage keys remain byte-for-byte untouched
    const afterSaves = await page.evaluate((keys) => {
      const out = {};
      for (const k of keys) out[k] = localStorage.getItem(k);
      return out;
    }, Object.keys(SEED_SAVES));
    for (const [k, v] of Object.entries(SEED_SAVES)) {
      assert(afterSaves[k] === v, `localStorage key untouched: ${k}`);
    }

    assert(consoleErrors.length === 0, "1440x900 zero console/page errors", consoleErrors.join(" | "));
    assert(failedReqs.length === 0, "1440x900 zero >=400 responses", failedReqs.join(" | "));
    await ctx.close();
  }

  // 2. Mobile 390x844 (home fold + full + dossier + about)
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));

    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((seed) => {
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED_SAVES);
    await page.reload({ waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

    // Above-the-fold capture BEFORE scrolling
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-fold.png") });

    // Verify responsive AVIF/WebP selection on mobile 390x844 DPR 2 (780px needed -> 960w or 640w)
    const m = await collectMobileMetrics(page);
    assert(!m.overflow, "390x844 home zero overflow");
    assert(m.headerH <= 64, "390x844 single-row header <= 64px", `${m.headerH}px`);
    assert(m.firstCtaBottom !== null && m.firstCtaBottom <= 844, "390x844 home first CTA above fold (<= 844px)", `${m.firstCtaBottom}px`);
    assert(
      /-(640w|960w)\.(avif|webp)$/.test(m.firstImgSrc) && m.firstImgNaturalW <= 960,
      "390x844 mobile loads 640w/960w responsive cover",
      `${m.firstImgSrc} (naturalW=${m.firstImgNaturalW})`
    );
    assert(m.smallTargets.length === 0, "390x844 home zero small targets (<44px)", JSON.stringify(m.smallTargets));
    assert(m.closePairs.length === 0, "390x844 home zero cramped targets (<8px gap)", JSON.stringify(m.closePairs));
    assert(m.tinyTexts.length === 0, "390x844 home zero tiny texts (<12px)", JSON.stringify(m.tinyTexts));
    assert(m.tables.every((t) => t.sw <= t.cw + 1), "390x844 home tables zero internal scroll", JSON.stringify(m.tables));

    // Verify bookmark dots lit on year strip and all 4 pills fit without clipping
    const litDots = await page.locator(".year-strip-dot.has-progress").count();
    assert(litDots === 3, "390x844 year-strip bookmark dots lit for 3 published works", String(litDots));
    const stripClip = await page.evaluate(() => {
      const s = document.querySelector(".year-strip");
      return s ? s.scrollWidth > s.clientWidth + 1 : false;
    });
    assert(!stripClip, "390x844 year-strip fits all 4 pills with lit dots without horizontal clip");

    // Scroll to verify lazy-loaded covers decode cleanly, then capture full-page
    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 450) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(450);
    const brokenImgs = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"))
    );
    assert(brokenImgs.length === 0, "390x844 all images decoded cleanly after scroll", JSON.stringify(brokenImgs));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-home.png"), fullPage: true });

    // Dossier page /works/redline-2011/
    await page.goto(baseUrl + "/works/redline-2011/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const dm = await collectMobileMetrics(page);
    assert(!dm.overflow, "390x844 dossier zero overflow");
    assert(dm.firstCtaBottom !== null && dm.firstCtaBottom <= 844, "390x844 dossier first CTA above fold (<= 844px)", `${dm.firstCtaBottom}px`);
    assert(dm.smallTargets.length === 0, "390x844 dossier zero small targets (<44px)", JSON.stringify(dm.smallTargets));
    assert(dm.closePairs.length === 0, "390x844 dossier zero cramped targets (<8px gap)", JSON.stringify(dm.closePairs));
    assert(dm.tinyTexts.length === 0, "390x844 dossier zero tiny texts (<12px)", JSON.stringify(dm.tinyTexts));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-dossier.png") });

    // About page /about/
    await page.goto(baseUrl + "/about/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const am = await collectMobileMetrics(page);
    assert(!am.overflow, "390x844 about zero overflow");
    assert(am.smallTargets.length === 0, "390x844 about zero small targets (<44px)", JSON.stringify(am.smallTargets));
    assert(am.closePairs.length === 0, "390x844 about zero cramped targets (<8px gap)", JSON.stringify(am.closePairs));
    assert(am.tinyTexts.length === 0, "390x844 about zero tiny texts (<12px)", JSON.stringify(am.tinyTexts));

    assert(errs.length === 0, "390x844 zero page errors", errs.join(" | "));
    await ctx.close();
  }

  // 3. Mobile 375x667 fold & strict checks
  {
    const ctx = await browser.newContext({
      viewport: { width: 375, height: 667 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const m = await collectMobileMetrics(page);
    assert(!m.overflow, "375x667 zero overflow");
    assert(m.headerH <= 64, "375x667 single-row header <= 64px", `${m.headerH}px`);
    assert(m.firstImgBottom !== null && m.firstImgBottom <= 667, "375x667 first 16:9 cover fully above fold (<= 667px)", `${m.firstImgBottom}px`);
    assert(m.smallTargets.length === 0, "375x667 zero small targets (<44px)", JSON.stringify(m.smallTargets));
    assert(m.closePairs.length === 0, "375x667 zero cramped targets (<8px gap)", JSON.stringify(m.closePairs));
    assert(m.tinyTexts.length === 0, "375x667 zero tiny texts (<12px)", JSON.stringify(m.tinyTexts));
    assert(errs.length === 0, "375x667 zero page errors");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-375-fold.png") });
    await ctx.close();
  }

  // 4. Mobile Landscape 844x390
  {
    const ctx = await browser.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const m = await collectMobileMetrics(page);
    assert(!m.overflow, "844x390 landscape zero overflow");
    assert(m.firstImgH !== null && m.firstImgH <= 320, "844x390 landscape cover height <= 320px", `${m.firstImgH}px`);
    assert(m.tables.every((t) => t.sw <= t.cw + 1), "844x390 landscape tables zero horizontal scroll", JSON.stringify(m.tables));
    assert(m.smallTargets.length === 0, "844x390 landscape zero small targets (<44px)", JSON.stringify(m.smallTargets));
    assert(m.tinyTexts.length === 0, "844x390 landscape zero tiny texts (<12px)", JSON.stringify(m.tinyTexts));
    assert(errs.length === 0, "844x390 landscape zero page errors");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-844-landscape.png") });
    await page.evaluate(() => document.getElementById("vol-fireworks-1999")?.scrollIntoView({ behavior: "instant", block: "start" }));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-844-landscape-card.png") });
    await ctx.close();
  }

  // 5. Verify all 8 screenshots exist
  for (const name of [
    "mobile-390-fold.png",
    "mobile-375-fold.png",
    "mobile-390-home.png",
    "mobile-390-dossier.png",
    "mobile-844-landscape.png",
    "desktop-dark-home.png",
    "desktop-light-home.png",
    "desktop-dark-2011.png",
  ]) {
    const p = path.join(SCREENSHOT_DIR, name);
    assert(fs.existsSync(p) && fs.statSync(p).size > 15 * 1024, `screenshot ready: ${name}`);
  }
} finally {
  if (browser) await browser.close();
  server.close();
}

if (errors.length > 0) {
  console.error(`[verify:site] FAIL (${errors.length} errors, ${checks} passed):`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log(`[verify:site] PASS (${checks} checks passed, 8 screenshots saved to ${SCREENSHOT_DIR})`);
