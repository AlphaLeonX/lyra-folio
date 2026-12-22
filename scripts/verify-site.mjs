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
const CHROME_PATH =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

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
  fireworks1999_saves_v1: JSON.stringify({
    s1: { chapterId: "ch06", savedAt: "2026-12-10T00:00:00Z" },
  }),
  still_2008_progress_v1: JSON.stringify({
    unlockedCgs: ["cg_first_sight_sunset", "cg_pizzahut_date_2005"],
    collectedProps: ["beckham_jersey_03"],
    completedChapters: ["ch01", "ch02"],
    endingReached: false,
  }),
  still_2008_auto_v1: JSON.stringify({ chapterId: "ch03" }),
  redline_2011_progress_v1: JSON.stringify({
    unlockedCgs: ["cg_ch01_netcafe_thread", "cg_ch02_desk_memo"],
    visitedChapters: ["ch01", "ch02"],
    completedChapters: ["ch01"],
    endingReached: false,
  }),
  redline_2011_auto_v1: JSON.stringify({ chapterId: "ch02" }),
};

async function collectMetrics(page) {
  return page.evaluate(() => {
    const interactive = [...document.querySelectorAll("a, button, summary")].filter((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return (
        s.display !== "none" &&
        s.visibility !== "hidden" &&
        parseFloat(s.opacity) > 0 &&
        r.width > 0 &&
        r.height > 0 &&
        !el.classList.contains("skip-link")
      );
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

    const boxes = interactive.map((el) => ({
      text: (el.textContent || "").trim().slice(0, 18),
      r: el.getBoundingClientRect(),
    }));
    const closePairs = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r;
        const b = boxes[j].r;
        // Skip nested ancestor/descendant boxes
        if (
          a.left <= b.left &&
          a.right >= b.right &&
          a.top <= b.top &&
          a.bottom >= b.bottom
        ) {
          continue;
        }
        if (
          b.left <= a.left &&
          b.right >= a.right &&
          b.top <= a.top &&
          b.bottom >= a.bottom
        ) {
          continue;
        }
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
          tinyTexts.push({
            cls: el.className,
            fs: fsPx.toFixed(1),
            text: el.textContent.trim().slice(0, 20),
          });
        }
      }
    }

    const header = document.querySelector(".site-header")?.getBoundingClientRect();
    const firstStage = document.querySelector(".story-card-stage")?.getBoundingClientRect();
    const secondStage = document.querySelectorAll(".story-card-stage")[1]?.getBoundingClientRect();
    const firstImgEl = document.querySelector(".story-card-img, .work-banner-img");
    const firstCta = document.querySelector(".plate-actions .btn-primary")?.getBoundingClientRect();
    const tables = [...document.querySelectorAll(".table-wrapper")].map((w) => ({
      sw: w.scrollWidth,
      cw: w.clientWidth,
    }));
    const crushedCaptions = [...document.querySelectorAll("caption")]
      .filter((c) => {
        const s = getComputedStyle(c);
        const r = c.getBoundingClientRect();
        return s.display !== "none" && s.visibility !== "hidden" && r.height > 0 && r.width < 200;
      })
      .map((c) => ({
        text: (c.textContent || "").trim().slice(0, 32),
        w: Math.round(c.getBoundingClientRect().width),
      }));

    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      headerH: header ? Math.round(header.height) : 0,
      firstStageH: firstStage ? Math.round(firstStage.height) : null,
      firstStageBottom: firstStage ? Math.round(firstStage.bottom) : null,
      secondStageTop: secondStage ? Math.round(secondStage.top) : null,
      firstImgSrc: firstImgEl?.currentSrc || "",
      firstImgNaturalW: firstImgEl?.naturalWidth || 0,
      firstCtaBottom: firstCta ? Math.round(firstCta.bottom) : null,
      smallTargets,
      closePairs,
      tinyTexts,
      tables,
      crushedCaptions,
    };
  });
}

async function scrollRevealAll(page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 350) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(850);
}

const { server, baseUrl } = await startServer();
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  // 1. Desktop 1440x900: Cinema Home + Work Dossier (Light/Dark) + About
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const consoleErrors = [];
    const failedReqs = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    page.on("response", (r) => {
      if (r.status() >= 400) failedReqs.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((seed) => {
      for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    }, SEED_SAVES);
    await page.reload({ waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1050);

    const m = await collectMetrics(page);
    assert(!m.overflow, "1440x900 home zero overflow");
    assert(m.headerH <= 64, "1440x900 header <= 64px", `${m.headerH}px`);
    assert(
      m.firstStageH !== null && Math.abs(m.firstStageH - 576) <= 4,
      "1440x900 Card 1 height ~576px (2.5:1 Inkle ratio)",
      `${m.firstStageH}px`
    );
    assert(
      m.secondStageTop !== null && m.secondStageTop < 900,
      "1440x900 Card 2 peeks above 900px fold",
      `top=${m.secondStageTop}px`
    );

    const loadedFonts = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family)
    );
    assert(
      loadedFonts.some((f) => f.includes("Lyra Serif")),
      "Lyra Serif webfont loaded",
      JSON.stringify(loadedFonts)
    );
    const homeFontReqs = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.includes("/fonts/"))
        .map((n) => new URL(n).pathname)
    );
    assert(
      homeFontReqs.includes("/fonts/lyra-serif-home.woff2") &&
        !homeFontReqs.includes("/fonts/lyra-serif-regular.woff2") &&
        !homeFontReqs.includes("/fonts/lyra-serif-bold.woff2"),
      "1440x900 homepage downloads ONLY lyra-serif-home.woff2",
      JSON.stringify(homeFontReqs)
    );

    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(bodyBg === "rgb(0, 0, 0)", "homepage canvas is pure cinema black #000", bodyBg);

    const fwBm = await page.locator('[data-bookmark-slug="fireworks-1999"]').textContent();
    const stBm = await page.locator('[data-bookmark-slug="still-2008"]').textContent();
    const rlBm = await page.locator('[data-bookmark-slug="redline-2011"]').textContent();
    assert((fwBm || "").includes("已终幕 · 3/33 帧"), "fireworks-1999 bookmark hydrated", fwBm);
    assert((stBm || "").includes("读至第三幕 · 2/22 帧"), "still-2008 bookmark hydrated", stBm);
    assert((rlBm || "").includes("读至第二幕 · 2/8 帧"), "redline-2011 bookmark hydrated", rlBm);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-home-top.png") });

    await scrollRevealAll(page);
    const cardStates = await page.evaluate(() =>
      [...document.querySelectorAll(".story-card")].map((el) => ({
        flipped: el.classList.contains("is-flipped"),
        opacity: getComputedStyle(el).opacity,
      }))
    );
    assert(
      cardStates.length === 4 && cardStates.every((c) => c.flipped && c.opacity === "1"),
      "all 4 homepage cards flipped to opacity 1 after scroll",
      JSON.stringify(cardStates)
    );
    const brokenHomeImgs = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"))
    );
    assert(brokenHomeImgs.length === 0, "1440x900 all images decoded", JSON.stringify(brokenHomeImgs));
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-home-full.png"),
      fullPage: true,
    });

    // Work page /works/redline-2011/ — default light warm paper, toggle dark & persist
    await page.goto(baseUrl + "/works/redline-2011/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const workTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    assert(workTheme === "light", "work dossier defaults to warm gallery paper (light)", workTheme);
    const wm = await collectMetrics(page);
    assert(!wm.overflow, "1440x900 work dossier zero overflow");
    assert(
      wm.firstCtaBottom !== null && wm.firstCtaBottom <= 900,
      "1440x900 work dossier CTA above fold",
      `${wm.firstCtaBottom}px`
    );
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-work-light.png") });

    await page.locator("#theme-toggle-btn").click();
    await page.waitForTimeout(200);
    await page.reload({ waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const persistedTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    const themeColor = await page.evaluate(() =>
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content")
    );
    assert(persistedTheme === "dark", "inner dark theme persisted after reload", persistedTheme);
    assert(themeColor === "#0e1012", "inner theme-color updated to #0e1012", themeColor);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-work-dark.png") });

    // Confirm returning to / stays pure cinema black #000 regardless of inner theme toggle
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(150);
    const homePageKind = await page.evaluate(() => document.documentElement.dataset.page);
    const homeBgAgain = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(
      homePageKind === "home" && homeBgAgain === "rgb(0, 0, 0)",
      "homepage stays pure black even when inner theme is dark",
      `${homePageKind} / ${homeBgAgain}`
    );

    // About page: catalog table + 5 FAQs
    await page.goto(baseUrl + "/about/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Reset to light for screenshot readability
    await page.locator("#theme-toggle-btn").click();
    await page.waitForTimeout(200);
    const aboutData = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      rows: document.querySelectorAll(".data-table.is-catalog tbody tr").length,
      faqs: document.querySelectorAll(".faq-item").length,
    }));
    assert(!aboutData.overflow, "1440x900 about zero overflow");
    assert(aboutData.rows === 4, "about page hosts 4-work catalog table", String(aboutData.rows));
    assert(aboutData.faqs === 5, "about page hosts 5 site FAQs", String(aboutData.faqs));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-about.png"), fullPage: true });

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

  // 2. prefers-reduced-motion: reduce -> all 4 cards immediately visible
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(100);
    const opacities = await page.evaluate(() =>
      [...document.querySelectorAll(".story-card")].map((el) => getComputedStyle(el).opacity)
    );
    assert(
      opacities.length === 4 && opacities.every((o) => o === "1"),
      "prefers-reduced-motion shows all 4 cards at opacity 1 immediately",
      JSON.stringify(opacities)
    );
    await ctx.close();
  }

  // 3. Mobile 390x844 (DPR 2)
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
    await page.waitForTimeout(1100);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-fold.png") });
    const m = await collectMetrics(page);
    assert(!m.overflow, "390x844 home zero overflow");
    assert(m.headerH <= 64, "390x844 header <= 64px", `${m.headerH}px`);
    assert(
      m.firstStageH !== null && Math.abs(m.firstStageH - 325) <= 4,
      "390x844 Card 1 height ~325px (1.2:1 Inkle ratio)",
      `${m.firstStageH}px`
    );
    assert(
      m.secondStageTop !== null && m.secondStageTop < 844,
      "390x844 Card 2 visible above 844px fold",
      `top=${m.secondStageTop}px`
    );
    assert(
      /-(640w|960w)\.(avif|webp)$/.test(m.firstImgSrc) && m.firstImgNaturalW <= 960,
      "390x844 mobile loads 640w/960w responsive cover",
      `${m.firstImgSrc} (naturalW=${m.firstImgNaturalW})`
    );
    assert(m.smallTargets.length === 0, "390x844 home zero small targets (<44px)", JSON.stringify(m.smallTargets));
    assert(m.closePairs.length === 0, "390x844 home zero cramped targets (<8px)", JSON.stringify(m.closePairs));
    assert(m.tinyTexts.length === 0, "390x844 home zero tiny texts (<12px)", JSON.stringify(m.tinyTexts));
    const mHomeFonts = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.includes("/fonts/"))
        .map((n) => new URL(n).pathname)
    );
    assert(
      mHomeFonts.includes("/fonts/lyra-serif-home.woff2") &&
        !mHomeFonts.includes("/fonts/lyra-serif-regular.woff2") &&
        !mHomeFonts.includes("/fonts/lyra-serif-bold.woff2"),
      "390x844 homepage downloads ONLY lyra-serif-home.woff2",
      JSON.stringify(mHomeFonts)
    );

    await scrollRevealAll(page);
    const brokenImgs = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"))
    );
    assert(brokenImgs.length === 0, "390x844 all images decoded", JSON.stringify(brokenImgs));
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-390-full.png"),
      fullPage: true,
    });

    // Mobile work page /works/redline-2011/
    await page.goto(baseUrl + "/works/redline-2011/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const dm = await collectMetrics(page);
    assert(!dm.overflow, "390x844 work zero overflow");
    assert(
      dm.firstCtaBottom !== null && dm.firstCtaBottom <= 844,
      "390x844 work CTA above fold",
      `${dm.firstCtaBottom}px`
    );
    assert(dm.smallTargets.length === 0, "390x844 work zero small targets (<44px)", JSON.stringify(dm.smallTargets));
    assert(dm.closePairs.length === 0, "390x844 work zero cramped targets (<8px)", JSON.stringify(dm.closePairs));
    assert(dm.tinyTexts.length === 0, "390x844 work zero tiny texts (<12px)", JSON.stringify(dm.tinyTexts));
    assert(dm.crushedCaptions.length === 0, "390x844 work zero crushed captions (<200px)", JSON.stringify(dm.crushedCaptions));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-work.png") });

    // Mobile sibling-nav single-row & 2-line overflow stress check on /works/still-2008/
    await page.goto(baseUrl + "/works/still-2008/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".sibling-nav").scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    const sibCheck = await page.evaluate(() => {
      const cards = [...document.querySelectorAll(".sibling-nav .sibling-card")];
      const prev = cards[0]?.getBoundingClientRect();
      const next = cards[1]?.getBoundingClientRect();
      const titleEl = cards[1]?.querySelector(".sibling-title");
      const origText = titleEl?.textContent ?? "";
      const overflowBefore = document.documentElement.scrollWidth > window.innerWidth + 1;
      if (titleEl) titleEl.textContent = "这是一个用来测试超长标题两行省略截断效果的三十字以上书名样本";
      const stressedRect = titleEl?.getBoundingClientRect();
      const lineH = titleEl ? parseFloat(getComputedStyle(titleEl).lineHeight) : 0;
      const overflowStressed = document.documentElement.scrollWidth > window.innerWidth + 1;
      if (titleEl) titleEl.textContent = origText;
      return {
        count: cards.length,
        prevTop: prev ? Math.round(prev.top) : null,
        nextTop: next ? Math.round(next.top) : null,
        prevRight: prev ? Math.round(prev.right) : null,
        nextLeft: next ? Math.round(next.left) : null,
        prevH: prev ? Math.round(prev.height) : 0,
        nextH: next ? Math.round(next.height) : 0,
        overflowBefore,
        overflowStressed,
        stressedH: stressedRect ? Math.round(stressedRect.height) : 0,
        maxTwoLinesH: Math.ceil(lineH * 2.2),
      };
    });
    assert(sibCheck.count === 2, "390x844 sibling nav renders 2 cards", JSON.stringify(sibCheck));
    assert(
      sibCheck.prevTop !== null &&
        sibCheck.nextTop !== null &&
        Math.abs(sibCheck.prevTop - sibCheck.nextTop) <= 1 &&
        sibCheck.prevRight + 8 <= sibCheck.nextLeft,
      "390x844 sibling nav sits on single row with >=8px gap",
      JSON.stringify(sibCheck)
    );
    assert(
      Math.abs(sibCheck.prevH - sibCheck.nextH) <= 1 && sibCheck.prevH >= 56,
      "390x844 sibling nav cards equal height >=56px",
      JSON.stringify(sibCheck)
    );
    assert(
      !sibCheck.overflowBefore &&
        !sibCheck.overflowStressed &&
        sibCheck.stressedH <= sibCheck.maxTwoLinesH,
      "390x844 sibling nav clamps 30+ char title to <=2 lines with zero overflow",
      JSON.stringify(sibCheck)
    );
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-sibling-nav.png") });

    // Mobile about page /about/
    await page.goto(baseUrl + "/about/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const am = await collectMetrics(page);
    assert(!am.overflow, "390x844 about zero overflow");
    assert(am.tables.every((t) => t.sw <= t.cw + 1), "390x844 about tables zero horizontal scroll", JSON.stringify(am.tables));
    assert(am.crushedCaptions.length === 0, "390x844 about zero crushed captions (<200px)", JSON.stringify(am.crushedCaptions));
    assert(am.smallTargets.length === 0, "390x844 about zero small targets (<44px)", JSON.stringify(am.smallTargets));
    assert(am.closePairs.length === 0, "390x844 about zero cramped targets (<8px)", JSON.stringify(am.closePairs));
    assert(am.tinyTexts.length === 0, "390x844 about zero tiny texts (<12px)", JSON.stringify(am.tinyTexts));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-about.png"), fullPage: true });

    assert(errs.length === 0, "390x844 zero page errors", errs.join(" | "));
    await ctx.close();
  }

  // 4. Mobile 375x667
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
    await page.waitForTimeout(1050);
    const m = await collectMetrics(page);
    assert(!m.overflow, "375x667 zero overflow");
    assert(m.headerH <= 64, "375x667 header <= 64px", `${m.headerH}px`);
    assert(
      m.firstStageBottom !== null && m.firstStageBottom <= 667,
      "375x667 Card 1 fully inside fold",
      `${m.firstStageBottom}px`
    );
    assert(m.smallTargets.length === 0, "375x667 zero small targets (<44px)", JSON.stringify(m.smallTargets));
    assert(m.closePairs.length === 0, "375x667 zero cramped targets (<8px)", JSON.stringify(m.closePairs));
    assert(m.tinyTexts.length === 0, "375x667 zero tiny texts (<12px)", JSON.stringify(m.tinyTexts));
    assert(errs.length === 0, "375x667 zero page errors");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-375-fold.png") });
    await ctx.close();
  }

  // 5. Mobile Landscape 844x390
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
    await page.waitForTimeout(1050);
    const m = await collectMetrics(page);
    assert(!m.overflow, "844x390 landscape zero overflow");
    assert(m.headerH <= 64, "844x390 landscape header <= 64px", `${m.headerH}px`);
    assert(
      m.firstStageBottom !== null && m.firstStageBottom <= 390,
      "844x390 landscape Card 1 fits inside fold",
      `${m.firstStageBottom}px`
    );
    assert(m.smallTargets.length === 0, "844x390 landscape zero small targets (<44px)", JSON.stringify(m.smallTargets));
    assert(m.closePairs.length === 0, "844x390 landscape zero cramped targets (<8px)", JSON.stringify(m.closePairs));
    assert(m.tinyTexts.length === 0, "844x390 landscape zero tiny texts (<12px)", JSON.stringify(m.tinyTexts));
    assert(errs.length === 0, "844x390 landscape zero page errors");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-844-landscape.png") });
    await ctx.close();
  }

  // 6. Verify all 12 screenshots exist
  for (const name of [
    "desktop-home-top.png",
    "desktop-home-full.png",
    "desktop-work-light.png",
    "desktop-work-dark.png",
    "desktop-about.png",
    "mobile-390-fold.png",
    "mobile-390-full.png",
    "mobile-390-work.png",
    "mobile-390-sibling-nav.png",
    "mobile-390-about.png",
    "mobile-375-fold.png",
    "mobile-844-landscape.png",
  ]) {
    const p = path.join(SCREENSHOT_DIR, name);
    assert(fs.existsSync(p) && fs.statSync(p).size > 15 * 1024, `screenshot ready: ${name}`);
  }
} finally {
  if (browser) await browser.close();
  server.closeAllConnections?.();
  server.close();
}

if (errors.length > 0) {
  console.error(`[verify:site] FAIL (${errors.length} errors, ${checks} passed):`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log(
  `[verify:site] PASS (${checks} checks passed, 12 screenshots saved to ${SCREENSHOT_DIR})`
);
