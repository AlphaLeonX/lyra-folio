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
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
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
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME[ext] ?? "application/octet-stream";
      const stat = fs.statSync(filePath);
      const range = req.headers.range;
      const isCacheableAsset =
        reqPath.startsWith("/images/") ||
        reqPath.startsWith("/fonts/") ||
        reqPath.startsWith("/media/");
      const cacheHeaders = isCacheableAsset
        ? { "Cache-Control": "public, max-age=3600" }
        : { "Cache-Control": "public, max-age=0, must-revalidate" };
      if (range && (ext === ".mp4" || ext === ".mp3")) {
        const match = range.match(/bytes=(\d*)-(\d*)/);
        const start = match && match[1] ? Number.parseInt(match[1], 10) : 0;
        const end = match && match[2] ? Math.min(stat.size - 1, Number.parseInt(match[2], 10)) : stat.size - 1;
        res.writeHead(206, {
          "Content-Type": contentType,
          "Accept-Ranges": "bytes",
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Content-Length": String(end - start + 1),
          ...cacheHeaders,
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": String(stat.size),
        ...cacheHeaders,
        ...(ext === ".mp4" || ext === ".mp3" ? { "Accept-Ranges": "bytes" } : {}),
      });
      fs.createReadStream(filePath).pipe(res);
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
  morse_2009_save_v2: JSON.stringify({
    currentAct: "act2",
    unlockedCgs: ["cg01", "cg02"],
    unlockedEndings: [],
    afterStoryUnlocked: false,
  }),
};

const WORK_PAGES = [
  { slug: "morse-2009", fileTag: "morse", hasReel: true, hasSprites: true, hasRoster: false, hasAudio: false },
  { slug: "redline-2011", fileTag: "redline", hasReel: true, hasSprites: true, hasRoster: true, hasAudio: true },
  { slug: "fireworks-1999", fileTag: "fireworks", hasReel: true, hasSprites: true, hasRoster: true, hasAudio: false },
  { slug: "still-2008", fileTag: "still", hasReel: true, hasSprites: true, hasRoster: true, hasAudio: true },
];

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
          text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 24),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      })
      .filter((t) => t.w < 44 || t.h < 44);

    const boxes = interactive.map((el) => ({
      text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 18),
      r: el.getBoundingClientRect(),
    }));
    const closePairs = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r;
        const b = boxes[j].r;
        if (a.left <= b.left && a.right >= b.right && a.top <= b.top && a.bottom >= b.bottom) continue;
        if (b.left <= a.left && b.right >= a.right && b.top <= a.top && b.bottom >= a.bottom) continue;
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
    const firstImgEl = document.querySelector(".story-card-img, .work-hero-bg-img");
    const firstCta = document.querySelector(".work-opening .btn-cinema, .work-opening .btn-cinema-disabled")?.getBoundingClientRect();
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
    for (let y = 0; y <= document.body.scrollHeight; y += 360) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 250));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(700);
}

const { server, baseUrl } = await startServer();
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  // 1. Desktop 1440x900: Cinema Home + All 4 Showcase Work Pages + About (with theme toggle)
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
    await page.waitForTimeout(1000);

    const m = await collectMetrics(page);
    assert(!m.overflow, "1440x900 home zero overflow");
    assert(m.headerH <= 64, "1440x900 header <= 64px", `${m.headerH}px`);
    assert(m.firstStageH !== null && Math.abs(m.firstStageH - 576) <= 4, "1440x900 Card 1 height ~576px", `${m.firstStageH}px`);
    assert(m.secondStageTop !== null && m.secondStageTop < 900, "1440x900 Card 2 peeks above fold", `top=${m.secondStageTop}px`);

    const homeFontCheck = await page.evaluate(() => ({
      reqs: performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.includes("/fonts/"))
        .map((n) => new URL(n).pathname),
      preloadHref:
        document.querySelector('link[rel="preload"][as="font"]')?.getAttribute("href") ?? "",
      navBrandTextShadow: (() => {
        const el = document.querySelector(".nav-brand");
        return el ? getComputedStyle(el).textShadow : "none";
      })(),
    }));
    assert(
      homeFontCheck.reqs.length === 1 &&
        /^\/fonts\/lyra-serif-home\.[0-9a-f]{8}\.woff2$/.test(homeFontCheck.reqs[0]) &&
        !homeFontCheck.reqs.some((r) => r.includes("lyra-serif-regular") || r.includes("lyra-serif-bold")) &&
        homeFontCheck.preloadHref === homeFontCheck.reqs[0],
      "1440x900 homepage downloads ONLY hashed lyra-serif-home.<hash>.woff2 matching preload href",
      JSON.stringify(homeFontCheck)
    );
    assert(
      homeFontCheck.navBrandTextShadow !== "none" && homeFontCheck.navBrandTextShadow.length > 0,
      "1440x900 .nav-brand renders layered starlight glow text-shadow",
      homeFontCheck.navBrandTextShadow
    );

    const homeSpecRules = await page.evaluate(() => {
      const el = document.querySelector('script[type="speculationrules"]');
      return el ? JSON.parse(el.textContent || "{}") : null;
    });
    assert(
      homeSpecRules &&
        Array.isArray(homeSpecRules.prefetch) &&
        Array.isArray(homeSpecRules.prerender) &&
        JSON.stringify(homeSpecRules).includes("/works/*") &&
        JSON.stringify(homeSpecRules).includes("/works/*.md"),
      "homepage defines valid speculationrules for /works/* excluding /works/*.md",
      JSON.stringify(homeSpecRules)
    );

    const homeSpriteReqs = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.includes("/sprite-"))
    );
    assert(homeSpriteReqs.length === 0, "homepage cold load downloads ZERO sprite files", JSON.stringify(homeSpriteReqs));

    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(bodyBg === "rgb(0, 0, 0)", "homepage canvas is pure cinema black #000", bodyBg);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-home-top.png") });

    // All 4 showcase work pages
    for (const wp of WORK_PAGES) {
      await page.goto(`${baseUrl}/works/${wp.slug}/`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);

      const wm = await collectMetrics(page);
      assert(!wm.overflow, `1440x900 ${wp.slug} zero overflow`);
      assert(wm.firstCtaBottom !== null && wm.firstCtaBottom <= 900, `1440x900 ${wp.slug} CTA above fold`, `${wm.firstCtaBottom}px`);
      assert(wm.smallTargets.length === 0, `1440x900 ${wp.slug} zero <44px targets`, JSON.stringify(wm.smallTargets));
      assert(wm.tinyTexts.length === 0, `1440x900 ${wp.slug} zero <12px text`, JSON.stringify(wm.tinyTexts));

      // Verify encyclopedia walls removed & theme toggle hidden on work pages
      const structure = await page.evaluate(() => ({
        tables: document.querySelectorAll(".data-table").length,
        faqs: document.querySelectorAll(".faq-list").length,
        themeToggle: document.querySelector("#theme-toggle-btn") !== null,
        hasHeroSprites: document.querySelectorAll(".work-hero-sprite img").length,
        hasRoster: document.querySelectorAll(".roster-item img").length,
        hasVideo: document.querySelector("video[data-showcase-reel]") !== null,
        videoPreload: document.querySelector("video[data-showcase-reel]")?.getAttribute("preload") ?? null,
        videoSourceSrc:
          document.querySelector("video[data-showcase-reel] source")?.getAttribute("src") ?? null,
        videoPoster:
          document.querySelector("video[data-showcase-reel]")?.getAttribute("poster") ?? null,
        videoDataPosterWebp:
          document.querySelector("video[data-showcase-reel]")?.getAttribute("data-poster-webp") ?? null,
        videoDataPosterAvif:
          document.querySelector("video[data-showcase-reel]")?.getAttribute("data-poster-avif") ?? null,
        hasAudio: document.querySelector("audio[data-audio-el]") !== null,
        audioPreload: document.querySelector("audio[data-audio-el]")?.getAttribute("preload") ?? null,
        audioSrc: document.querySelector("audio[data-audio-el]")?.getAttribute("src") ?? null,
      }));
      assert(structure.tables === 0 && structure.faqs === 0, `${wp.slug} removed spec tables & FAQ walls`, JSON.stringify(structure));
      assert(!structure.themeToggle, `${wp.slug} hides inner light/dark toggle`);
      assert(wp.hasSprites ? structure.hasHeroSprites >= 1 : structure.hasHeroSprites === 0, `${wp.slug} hero sprites match`, String(structure.hasHeroSprites));
      assert(wp.hasRoster ? structure.hasRoster >= 3 : structure.hasRoster === 0, `${wp.slug} roster matches`, String(structure.hasRoster));
      const avifPosterRe = new RegExp(`^/media/${wp.slug}-poster\\.avif\\?v=[0-9a-f]{8}$`);
      const webpPosterRe = new RegExp(`^/media/${wp.slug}-poster\\.webp\\?v=[0-9a-f]{8}$`);
      const reelSrcRe = new RegExp(`^/media/${wp.slug}-reel\\.mp4\\?v=[0-9a-f]{8}$`);
      const audioSrcRe = new RegExp(`^/media/${wp.slug}-preview\\.mp3\\?v=[0-9a-f]{8}$`);
      assert(
        wp.hasReel
          ? structure.hasVideo &&
              structure.videoPreload === "none" &&
              reelSrcRe.test(structure.videoSourceSrc ?? "") &&
              webpPosterRe.test(structure.videoDataPosterWebp ?? "") &&
              avifPosterRe.test(structure.videoDataPosterAvif ?? "") &&
              (structure.videoPoster === null ||
                avifPosterRe.test(structure.videoPoster) ||
                webpPosterRe.test(structure.videoPoster))
          : !structure.hasVideo,
        `${wp.slug} video reel preload="none" & versioned posters/source`,
        JSON.stringify(structure)
      );
      assert(
        wp.hasAudio
          ? structure.hasAudio &&
              structure.audioPreload === "none" &&
              audioSrcRe.test(structure.audioSrc ?? "")
          : !structure.hasAudio,
        `${wp.slug} audio preview preload="none" & versioned src`,
        JSON.stringify(structure)
      );

      // Wait briefly for deferred AVIF poster fetch on above-fold desktop reels before screenshotting
      if (wp.hasReel) {
        const expectedPosterAttr = structure.videoDataPosterAvif ?? "";
        await page.waitForFunction(
          (posterAttr) => {
            const v = document.querySelector("video[data-showcase-reel]");
            if (!v || v.getAttribute("poster") !== posterAttr) return false;
            return performance
              .getEntriesByType("resource")
              .some((e) => {
                const u = new URL(e.name);
                return u.pathname + u.search === posterAttr;
              });
          },
          expectedPosterAttr,
          { timeout: 2000 }
        );
        await page.waitForTimeout(150);
        const posterFetched = await page.evaluate(
          (posterAttr) =>
            performance
              .getEntriesByType("resource")
              .some((e) => {
                const u = new URL(e.name);
                return u.pathname + u.search === posterAttr;
              }),
          expectedPosterAttr
        );
        assert(
          posterFetched,
          `1440x900 ${wp.slug} actually fetches ${expectedPosterAttr} above fold before scroll`
        );
      }

      // Save hero/fold screenshot
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `desktop-work-${wp.fileTag}.png`) });

      // Scroll through to trigger lazy images & reveal animations
      await scrollRevealAll(page);
      await page.waitForTimeout(300);

      const brokenImgs = await page.evaluate(() =>
        [...document.querySelectorAll("img")]
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute("src"))
      );
      assert(brokenImgs.length === 0, `1440x900 ${wp.slug} all images decoded`, JSON.stringify(brokenImgs));

      if (wp.hasSprites) {
        const spriteStates = await page.evaluate(() =>
          [...document.querySelectorAll(".work-hero-sprite-inner img, .roster-portrait img")].map((img) => {
            const cs = getComputedStyle(img);
            return {
              src: img.currentSrc,
              nw: img.naturalWidth,
              opacity: cs.opacity,
              filter: cs.filter,
              ready: img.classList.contains("is-ready"),
            };
          })
        );
        assert(
          spriteStates.length > 0 &&
            spriteStates.every(
              (s) =>
                s.nw > 0 &&
                s.src.endsWith(".avif") &&
                s.opacity === "1" &&
                s.filter.includes("drop-shadow") &&
                s.ready
            ),
          `1440x900 ${wp.slug} all hero & roster sprites use AVIF, decoded, opacity=1, drop-shadow active`,
          JSON.stringify(spriteStates)
        );
      }

      if (wp.hasReel) {
        const hydratedPoster = await page.evaluate(() =>
          document.querySelector("video[data-showcase-reel]")?.getAttribute("poster") ?? ""
        );
        assert(
          hydratedPoster.split("?")[0].endsWith(".avif") && /\?v=[0-9a-f]{8}$/.test(hydratedPoster),
          `${wp.slug} video poster hydrated to versioned AVIF after hero/scroll`,
          hydratedPoster
        );
        const toggleBtn = page.locator("[data-reel-toggle]");
        await toggleBtn.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        const beforeState = await page.evaluate(() => {
          const v = document.querySelector("video[data-showcase-reel]");
          return v ? v.paused : null;
        });
        await toggleBtn.click();
        await page.waitForTimeout(250);
        const afterState = await page.evaluate(() => {
          const v = document.querySelector("video[data-showcase-reel]");
          return v ? v.paused : null;
        });
        assert(beforeState !== afterState, `${wp.slug} reel pause/play button toggles playback`, `${beforeState} -> ${afterState}`);

        const fsBtn = page.locator("[data-reel-fullscreen]");
        const fsInit = await page.evaluate(() => {
          const btn = document.querySelector("[data-reel-fullscreen]");
          if (!btn) return null;
          const r = btn.getBoundingClientRect();
          return {
            visible: r.width > 0 && r.height > 0,
            label: btn.getAttribute("aria-label"),
          };
        });
        assert(
          fsInit && fsInit.visible && fsInit.label === "全屏播放实机预览",
          `${wp.slug} fullscreen button visible with initial aria-label`,
          JSON.stringify(fsInit)
        );

        await fsBtn.click();
        await page.waitForTimeout(250);
        const fsEntered = await page.evaluate(() => {
          const frame = document.querySelector("[data-reel-frame]");
          const v = document.querySelector("video[data-showcase-reel]");
          const btn = document.querySelector("[data-reel-fullscreen]");
          return {
            active:
              frame !== null &&
              (document.fullscreenElement === frame ||
                frame.classList.contains("is-pseudo-fullscreen")),
            hasClass: btn?.classList.contains("is-fullscreen") ?? false,
            label: btn?.getAttribute("aria-label") ?? null,
            objectFit: v ? getComputedStyle(v).objectFit : null,
            playing: v ? !v.paused : false,
          };
        });
        assert(
          fsEntered.active &&
            fsEntered.hasClass &&
            fsEntered.label === "退出全屏" &&
            fsEntered.objectFit === "contain" &&
            fsEntered.playing,
          `${wp.slug} enters fullscreen cleanly with contain fit & active playback`,
          JSON.stringify(fsEntered)
        );

        if (wp.slug === "still-2008") {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, "desktop-work-still-reel-fullscreen.png"),
          });
        }

        await fsBtn.click();
        await page.waitForTimeout(250);
        const fsExited = await page.evaluate(() => {
          const frame = document.querySelector("[data-reel-frame]");
          const btn = document.querySelector("[data-reel-fullscreen]");
          return {
            active:
              frame !== null &&
              (document.fullscreenElement === frame ||
                frame.classList.contains("is-pseudo-fullscreen")),
            hasClass: btn?.classList.contains("is-fullscreen") ?? false,
            label: btn?.getAttribute("aria-label") ?? null,
          };
        });
        assert(
          !fsExited.active && !fsExited.hasClass && fsExited.label === "全屏播放实机预览",
          `${wp.slug} exits fullscreen cleanly & restores aria-label`,
          JSON.stringify(fsExited)
        );
      }

      if (wp.slug === "redline-2011") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "desktop-work-redline-full.png"),
          fullPage: true,
        });
      }
      if (wp.slug === "fireworks-1999") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "desktop-work-fireworks-full.png"),
          fullPage: true,
        });
      }
      if (wp.slug === "still-2008") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "desktop-work-still-full.png"),
          fullPage: true,
        });
      }
      if (wp.slug === "morse-2009") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "desktop-work-morse-full.png"),
          fullPage: true,
        });
      }
    }

    // About page: catalog table + 5 FAQs + inner light/dark toggle persistence
    await page.goto(baseUrl + "/about/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const aboutData = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      rows: document.querySelectorAll(".data-table.is-catalog tbody tr").length,
      faqs: document.querySelectorAll(".faq-item").length,
      theme: document.documentElement.dataset.theme,
    }));
    assert(!aboutData.overflow, "1440x900 about zero overflow");
    assert(aboutData.rows === 4, "about page hosts 4-work catalog table", String(aboutData.rows));
    assert(aboutData.faqs === 5, "about page hosts 5 site FAQs", String(aboutData.faqs));
    assert(aboutData.theme === "light", "about defaults to warm paper light theme", aboutData.theme);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-about.png"), fullPage: true });

    await page.locator("#theme-toggle-btn").click();
    await page.waitForTimeout(200);
    await page.reload({ waitUntil: "networkidle" });
    const persistedAboutTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    assert(persistedAboutTheme === "dark", "about dark theme persisted across reload", persistedAboutTheme);

    // Confirm returning to / stays pure black #000
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    const homeBgAgain = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert(homeBgAgain === "rgb(0, 0, 0)", "homepage stays pure black even when about theme is dark", homeBgAgain);

    // Verify all seeded work localStorage keys remain untouched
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

  // 2. prefers-reduced-motion: reduce -> homepage cards visible + work video stays paused
  {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    const opacities = await page.evaluate(() =>
      [...document.querySelectorAll(".story-card")].map((el) => getComputedStyle(el).opacity)
    );
    assert(
      opacities.length === 4 && opacities.every((o) => o === "1"),
      "prefers-reduced-motion shows all 4 home cards immediately",
      JSON.stringify(opacities)
    );

    await page.goto(`${baseUrl}/works/redline-2011/`, { waitUntil: "networkidle" });
    await page.locator("video[data-showcase-reel]").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    const reducedVideoPaused = await page.evaluate(() => {
      const v = document.querySelector("video[data-showcase-reel]");
      return v ? v.paused : null;
    });
    assert(reducedVideoPaused === true, "prefers-reduced-motion keeps reel video paused", String(reducedVideoPaused));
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
    await page.waitForTimeout(900);
    const m = await collectMetrics(page);
    assert(!m.overflow, "390x844 home zero overflow");
    assert(m.firstStageH !== null && Math.abs(m.firstStageH - 325) <= 4, "390x844 Card 1 height ~325px", `${m.firstStageH}px`);
    assert(m.smallTargets.length === 0, "390x844 home zero small targets", JSON.stringify(m.smallTargets));
    assert(m.closePairs.length === 0, "390x844 home zero cramped targets", JSON.stringify(m.closePairs));
    assert(m.tinyTexts.length === 0, "390x844 home zero tiny texts", JSON.stringify(m.tinyTexts));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-fold.png") });

    // Mobile checks on all 4 showcase work pages
    for (const wp of WORK_PAGES) {
      await page.goto(`${baseUrl}/works/${wp.slug}/`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(280);
      const dm = await collectMetrics(page);
      assert(!dm.overflow, `390x844 ${wp.slug} zero overflow`);
      assert(dm.firstCtaBottom !== null && dm.firstCtaBottom <= 844, `390x844 ${wp.slug} CTA above fold`, `${dm.firstCtaBottom}px`);
      assert(dm.smallTargets.length === 0, `390x844 ${wp.slug} zero small targets`, JSON.stringify(dm.smallTargets));
      assert(dm.closePairs.length === 0, `390x844 ${wp.slug} zero cramped targets`, JSON.stringify(dm.closePairs));
      assert(dm.tinyTexts.length === 0, `390x844 ${wp.slug} zero tiny texts`, JSON.stringify(dm.tinyTexts));
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `mobile-390-work-${wp.fileTag}.png`) });

      if (wp.slug === "redline-2011") {
        await scrollRevealAll(page);
        await page.waitForTimeout(250);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "mobile-390-work-redline-full.png"),
          fullPage: true,
        });
      }
    }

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
      "390x844 sibling nav single row >=8px gap",
      JSON.stringify(sibCheck)
    );
    assert(
      Math.abs(sibCheck.prevH - sibCheck.nextH) <= 1 && sibCheck.prevH >= 56,
      "390x844 sibling nav equal height >=56px",
      JSON.stringify(sibCheck)
    );
    assert(
      !sibCheck.overflowBefore && !sibCheck.overflowStressed && sibCheck.stressedH <= sibCheck.maxTwoLinesH,
      "390x844 sibling nav clamps 30+ char title to <=2 lines",
      JSON.stringify(sibCheck)
    );
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-390-sibling-nav.png") });

    // Mobile about page
    await page.goto(baseUrl + "/about/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const am = await collectMetrics(page);
    assert(!am.overflow, "390x844 about zero overflow");
    assert(am.tables.every((t) => t.sw <= t.cw + 1), "390x844 about tables zero horizontal scroll");
    assert(am.crushedCaptions.length === 0, "390x844 about zero crushed captions");
    assert(am.smallTargets.length === 0, "390x844 about zero small targets");
    assert(am.tinyTexts.length === 0, "390x844 about zero tiny texts");
    assert(errs.length === 0, "390x844 zero page errors", errs.join(" | "));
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
    await page.goto(`${baseUrl}/works/redline-2011/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const m = await collectMetrics(page);
    assert(!m.overflow, "844x390 landscape work zero overflow");
    assert(m.smallTargets.length === 0, "844x390 landscape work zero small targets");
    assert(m.tinyTexts.length === 0, "844x390 landscape work zero tiny texts");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-844-work-landscape.png") });
    await ctx.close();
  }

  // 5. Stall / Black-box regression test on /works/fireworks-1999/
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    let releaseSprite;
    const holdPromise = new Promise((r) => {
      releaseSprite = r;
    });
    const spriteDiskPath = path.join(
      DIST_DIR,
      "images/showcase/fireworks-1999/sprite-baicai_winter_smile.avif"
    );
    const spriteBytes = fs.readFileSync(spriteDiskPath);

    await page.route("**/images/showcase/fireworks-1999/sprite-baicai_winter_smile.avif", async (route) => {
      await holdPromise;
      await route.fulfill({
        status: 200,
        contentType: "image/avif",
        headers: { "Cache-Control": "public, max-age=3600" },
        body: spriteBytes,
      });
    });

    await page.goto(`${baseUrl}/works/fireworks-1999/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    const stalledState = await page.evaluate(() => {
      const img = document.querySelector(".work-hero-sprite-inner img");
      if (!img) return null;
      const cs = getComputedStyle(img);
      return { opacity: cs.opacity, filter: cs.filter, ready: img.classList.contains("is-ready") };
    });
    assert(
      stalledState && stalledState.opacity === "0" && stalledState.filter === "none" && !stalledState.ready,
      "stalled hero sprite hides opacity=0 and filter=none (zero black box)",
      JSON.stringify(stalledState)
    );

    releaseSprite();
    await page.waitForFunction(() => {
      const img = document.querySelector(".work-hero-sprite-inner img");
      return img && img.classList.contains("is-ready") && getComputedStyle(img).opacity === "1";
    }, { timeout: 5000 });
    const recoveredState = await page.evaluate(() => {
      const img = document.querySelector(".work-hero-sprite-inner img");
      const cs = getComputedStyle(img);
      return { opacity: cs.opacity, filter: cs.filter, nw: img.naturalWidth };
    });
    assert(
      recoveredState.opacity === "1" &&
        recoveredState.filter.includes("drop-shadow") &&
        recoveredState.nw > 0,
      "hero sprite reveals cleanly with drop-shadow once loaded",
      JSON.stringify(recoveredState)
    );
    await ctx.close();
  }

  // 6. Priority waterfall + Warm cache instant-reveal + Resize/orientation anti-jitter
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    const reqs = [];
    cdp.on("Network.requestWillBeSent", (e) => {
      reqs.push({
        path: e.request.url.replace(baseUrl, ""),
        priority: e.request.initialPriority,
      });
    });

    await page.goto(`${baseUrl}/works/fireworks-1999/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const heroSpriteIdx = reqs.findIndex((r) => r.path.endsWith("/sprite-baicai_winter_smile.avif"));
    const heroSpriteReq = heroSpriteIdx >= 0 ? reqs[heroSpriteIdx] : null;
    const posterIdx = reqs.findIndex((r) => r.path.includes("fireworks-1999-poster"));
    assert(
      heroSpriteReq && heroSpriteReq.priority === "High" && (posterIdx === -1 || heroSpriteIdx < posterIdx),
      "cold load prioritizes hero sprite AVIF as High before poster",
      JSON.stringify(reqs.filter((r) => r.path.includes("sprite-") || r.path.includes("poster") || r.path.includes("covers/")))
    );

    // Resize & orientation anti-jitter test
    const initialSrc = await page.evaluate(
      () => document.querySelector(".work-hero-sprite-inner img")?.currentSrc || ""
    );
    const heroReqsBefore = reqs.filter((r) => r.path.includes("sprite-baicai_winter_smile")).length;
    for (const vp of [
      { width: 844, height: 390 },
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(120);
      const cur = await page.evaluate(() => {
        const img = document.querySelector(".work-hero-sprite-inner img");
        return { src: img?.currentSrc || "", opacity: img ? getComputedStyle(img).opacity : "0" };
      });
      assert(
        cur.src === initialSrc && cur.opacity === "1",
        `resize ${vp.width}x${vp.height} keeps exact currentSrc & opacity=1`,
        JSON.stringify(cur)
      );
    }
    const heroReqsAfter = reqs.filter((r) => r.path.includes("sprite-baicai_winter_smile")).length;
    assert(
      heroReqsAfter === heroReqsBefore,
      "resize/orientation triggers ZERO extra hero sprite requests",
      `${heroReqsBefore} -> ${heroReqsAfter}`
    );

    // Warm cache instant-reveal test
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(50);
    const warmState = await page.evaluate(() => {
      const img = document.querySelector(".work-hero-sprite-inner img");
      if (!img) return null;
      const cs = getComputedStyle(img);
      return {
        ready: img.classList.contains("is-ready"),
        instant: img.classList.contains("is-instant"),
        opacity: cs.opacity,
        filter: cs.filter,
      };
    });
    assert(
      warmState &&
        warmState.ready &&
        warmState.instant &&
        warmState.opacity === "1" &&
        warmState.filter.includes("drop-shadow"),
      "warm cache reload reveals hero sprite synchronously (is-ready + is-instant)",
      JSON.stringify(warmState)
    );
    await ctx.close();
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
console.log(`[verify:site] PASS (${checks} checks passed, screenshots saved to ${SCREENSHOT_DIR})`);
