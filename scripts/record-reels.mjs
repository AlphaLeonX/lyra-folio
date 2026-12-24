import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const LYRA_DIR = path.resolve(ROOT, "..");
const MEDIA_DIR = path.join(ROOT, "public", "media");
const CHECK_DIR =
  process.env.REEL_CHECK_DIR ??
  "/Users/leon/.gemini/antigravity-cli/brain/1b09aaa5-f47a-4e2f-b699-41704c48b71a/scratch/reel-check-1080p";
const CHROME_PATH =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG_BIN = fs.existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg";

const require = createRequire(import.meta.url);
const sharp = require(path.join(LYRA_DIR, "redline-2011", "node_modules", "sharp"));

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

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json",
};

const TARGET_WORKS = [
  {
    slug: "redline-2011",
    startPattern: /开始阅读/,
    durationSec: 11.5,
    posterAt: "8.8",
    events: [
      { atMs: 1400, kind: "start" },
      { atMs: 2800, kind: "advance" },
      { atMs: 4200, kind: "advance" },
      { atMs: 5600, kind: "advance" },
      { atMs: 6900, kind: "advance" },
      { atMs: 8200, kind: "advance" },
      { atMs: 9500, kind: "advance" },
    ],
    doubleTapAdvance: false,
  },
  {
    slug: "fireworks-1999",
    startPattern: /从第一幕开始|开始阅读/,
    durationSec: 11.5,
    posterAt: "8.8",
    events: [
      { atMs: 1400, kind: "start" },
      { atMs: 2600, kind: "advance" },
      { atMs: 3650, kind: "advance" },
      { atMs: 4700, kind: "advance" },
      { atMs: 5750, kind: "advance" },
      { atMs: 6800, kind: "advance" },
      { atMs: 7850, kind: "advance" },
      { atMs: 9100, kind: "advance" },
    ],
    doubleTapAdvance: true,
  },
  {
    slug: "morse-2009",
    durationSec: 17.5,
    posterAt: "6.0",
    checkTimes: ["1.0", "3.4", "6.0", "10.5", "16.0"],
    preRecordSetup: async (page) => {
      await page.evaluate(() => {
        localStorage.setItem(
          "morse_2009_save_v2",
          JSON.stringify({
            currentAct: "act1",
            stageMode: "desktop",
            activeSceneId: "scene2_noon",
            activeBeatId: "s2_07",
            storyFlags: {},
            backlog: [],
            solvedLayers: [],
            completedQqRounds: [],
            seenQqOpenings: [],
            collectedClues: ["clue_initial_rules"],
            excerptedFloors: [1],
            triedHypotheses: [],
            act3ValleyResolved: false,
            act3SilentShown: false,
            liveCountdownIndex: 0,
            herReverseCompleted: false,
            unlockedWaves: ["prologue", "act1"],
            unlockedChapters: ["scene0_midnight_hook", "scene2_noon"],
            unlockedEndings: [],
            unlockedCgs: ["cg01"],
            afterStoryUnlocked: false,
            playerNote: "",
          })
        );
      });
      await page.reload({ waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.getByRole("button", { name: "继续腊月廿八那一天" }).click();
      await page.waitForTimeout(700);
    },
    customScript: async (page, t0) => {
      const waitUntil = async (ms) => {
        const d = ms - (Date.now() - t0);
        if (d > 0) await page.waitForTimeout(d);
      };
      const typingPill = page.locator('[data-qq-typing="true"]');

      // 0 - 1.8s: Calm XP Desktop establishing shot
      await waitUntil(1800);
      await page.getByRole("button", { name: /打开 QQ 聊天窗|QQ 2009/ }).first().click();

      // 1.8 - 4.6s: Show QQ opening "对方正在输入..." clearly
      await waitUntil(4600);
      if (await typingPill.isVisible().catch(() => false)) {
        await typingPill.click();
      }

      // 4.6 - 6.9s: Calm pause to read her 12:12:08 message and both reply choices
      await waitUntil(6900);
      await page.getByRole("button", { name: /老实求提示/ }).click();

      // 6.9 - 9.8s: Player message + typing pause before her playful reply
      await waitUntil(9800);
      if (await typingPill.isVisible().catch(() => false)) {
        await typingPill.click();
      }

      // 9.8 - 11.8s: Calm pause to read her 12:12:59 reaction
      await waitUntil(11800);
      await page.locator("div.z-30").getByRole("button", { name: "关闭(C)" }).click();

      // 12.4s: Open CipherWorkbench (Layer 1 Morse -> Digits, zero spoiler)
      await waitUntil(12400);
      await page.getByRole("button", { name: /密码精灵/ }).first().click();

      // 14.0s: Solve token 1 (****- -> 4)
      await waitUntil(14000);
      await page.locator("div.z-30 .grid-cols-5 button", { hasText: "****-" }).click();

      // 15.5s: Solve token 2 (*---- -> 1), stopping at 2/3 to avoid revealing full 22 digits
      await waitUntil(15500);
      await page.locator("div.z-30 .grid-cols-5 button", { hasText: "*----" }).click();

      await waitUntil(17500);
    },
  },
  {
    slug: "still-2008",
    startPattern: /开始阅读/,
    durationSec: 11.5,
    posterAt: "5.8",
    events: [
      { atMs: 1400, kind: "start" },
      { atMs: 2800, kind: "advance" },
      { atMs: 4200, kind: "advance" },
      { atMs: 5800, kind: "advance" },
      { atMs: 7200, kind: "advance" },
      { atMs: 8700, kind: "advance" },
      { atMs: 10100, kind: "advance" },
    ],
    doubleTapAdvance: false,
  },
];

const MAX_REEL_BYTES = Math.floor(4.5 * 1024 * 1024);
const REC_W = 1920;
const REC_H = 1080;
const TARGET_FPS = 30;

function startStaticServer(distDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
      let rel = decodeURIComponent(reqUrl.pathname);
      if (rel === "/") rel = "/index.html";
      let filePath = path.join(distDir, rel);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function encodeFromConcat(concatPath, mp4Path, durationSec, crf) {
  execFileSync(
    FFMPEG_BIN,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatPath,
      "-vf",
      `fps=${TARGET_FPS},fade=t=in:st=0:d=0.35,fade=t=out:st=${(
        durationSec - 0.45
      ).toFixed(2)}:d=0.45`,
      "-t",
      String(durationSec),
      "-c:v",
      "libx264",
      "-profile:v",
      "high",
      "-level",
      "4.1",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      String(crf),
      "-preset",
      "slow",
      "-an",
      "-movflags",
      "+faststart",
      mp4Path,
    ],
    { stdio: "inherit" }
  );
  return fs.statSync(mp4Path).size;
}

async function advanceBeat(page, target, eventIndex) {
  if (target.clickDialogueOnly) {
    const cx = Math.round(REC_W * 0.5);
    const cy = Math.round(REC_H * 0.86);
    await page.mouse.click(cx, cy);
    if (target.doubleTapAdvance) {
      await page.waitForTimeout(160);
      await page.mouse.click(cx, cy);
    }
    return;
  }

  const choiceBtn = await page.evaluate((recH) => {
    const candidates = [...document.querySelectorAll("button")].filter((el) => {
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) < 0.5) {
        return false;
      }
      if (el.disabled) return false;
      const r = el.getBoundingClientRect();
      const label = ((el.textContent || "") + " " + (el.getAttribute("aria-label") || "")).trim();
      if (!label || /静音|声音|菜单|自动|快进|回看|纯图|存档|跳过|关闭|目录/.test(label)) {
        return false;
      }
      return r.width >= 160 && r.height >= 36 && r.top >= recH * 0.14 && r.bottom <= recH * 0.90;
    });
    if (candidates.length === 0) return null;
    const r = candidates[0].getBoundingClientRect();
    return {
      x: Math.round(r.left + r.width / 2),
      y: Math.round(r.top + r.height / 2),
      text: (candidates[0].textContent || "").trim().slice(0, 28),
    };
  }, REC_H);

  if (choiceBtn) {
    console.log(`[reel:${target.slug}] event ${eventIndex}: choice -> "${choiceBtn.text}"`);
    await page.mouse.click(choiceBtn.x, choiceBtn.y);
  } else {
    const cx = Math.round(REC_W * 0.5);
    const cy = Math.round(REC_H * 0.86);
    await page.mouse.click(cx, cy);
    if (target.doubleTapAdvance) {
      await page.waitForTimeout(160);
      await page.mouse.click(cx, cy);
    }
  }
}

async function recordWork(chromium, target, onlySlugs) {
  if (onlySlugs.length > 0 && !onlySlugs.includes(target.slug)) return;
  const distDir = path.join(LYRA_DIR, target.slug, "dist");
  if (!fs.existsSync(path.join(distDir, "index.html"))) {
    throw new Error(`Missing built dist/index.html for ${target.slug}: ${distDir}`);
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `lyra-reel-1080p-${target.slug}-`));
  const { server, baseUrl } = await startStaticServer(distDir);
  let browser;
  const captured = [];

  try {
    browser = await chromium.launch({
      headless: true,
      executablePath: CHROME_PATH,
      args: [
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--ignore-gpu-blocklist",
        "--enable-webgl",
      ],
    });
    const ctx = await browser.newContext({
      viewport: null,
      reducedMotion: "no-preference",
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: REC_W,
      height: REC_H,
      deviceScaleFactor: 1,
      mobile: false,
    });
    page.on("pageerror", (e) => console.warn(`[reel:${target.slug}] pageerror: ${e.message}`));

    await page.goto(baseUrl + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    if (target.preRecordSetup) {
      await target.preRecordSetup(page);
    }

    let recording = true;
    cdp.on("Page.screencastFrame", (ev) => {
      cdp.send("Page.screencastFrameAck", { sessionId: ev.sessionId }).catch(() => {});
      if (!recording) return;
      captured.push({
        buf: Buffer.from(ev.data, "base64"),
        monoTs: ev.metadata?.monotonicTimestamp ?? Date.now() / 1000,
      });
    });

    const t0 = Date.now();
    await cdp.send("Page.startScreencast", {
      format: "jpeg",
      quality: 98,
      maxWidth: REC_W,
      maxHeight: REC_H,
      everyNthFrame: 1,
    });

    const totalMs = Math.round(target.durationSec * 1000);
    if (target.customScript) {
      await target.customScript(page, t0);
    } else {
      for (let idx = 0; idx < target.events.length; idx++) {
        const ev = target.events[idx];
        const waitMs = ev.atMs - (Date.now() - t0);
        if (waitMs > 0) await page.waitForTimeout(waitMs);
        if (ev.kind === "start") {
          const startBtn = page.getByRole("button", { name: target.startPattern }).first();
          await startBtn.click({ timeout: 10000 }).catch(() => {});
        } else {
          await advanceBeat(page, target, idx + 1);
        }
      }
    }

    const remainMs = totalMs - (Date.now() - t0);
    if (remainMs > 0) await page.waitForTimeout(remainMs);

    recording = false;
    await cdp.send("Page.stopScreencast");
    await ctx.close();
  } finally {
    if (browser) await browser.close();
    server.closeAllConnections?.();
    server.close();
  }

  if (captured.length < 10) {
    throw new Error(`Too few captured frames for ${target.slug}: ${captured.length}`);
  }

  const firstMeta = await sharp(captured[0].buf).metadata();
  if (firstMeta.width !== REC_W || firstMeta.height !== REC_H) {
    throw new Error(
      `Unexpected screencast frame size for ${target.slug}: got ${firstMeta.width}x${firstMeta.height}, expected ${REC_W}x${REC_H}`
    );
  }

  // Deduplicate/filter non-monotonic timestamps and flush JPEG frames to tmpDir
  const baseTs = captured[0].monoTs;
  const kept = [];
  for (let i = 0; i < captured.length; i++) {
    const relSec = Math.max(0, captured[i].monoTs - baseTs);
    if (kept.length > 0 && relSec - kept[kept.length - 1].relSec < 0.004) continue;
    const filePath = path.join(tmpDir, `frame-${String(kept.length).padStart(4, "0")}.jpg`);
    fs.writeFileSync(filePath, captured[i].buf);
    kept.push({ filePath, relSec });
  }
  captured.length = 0;

  const concatLines = [];
  for (let i = 0; i < kept.length; i++) {
    const durSec =
      i + 1 < kept.length
        ? Math.max(0.012, kept[i + 1].relSec - kept[i].relSec)
        : Math.max(0.04, target.durationSec - kept[i].relSec);
    concatLines.push(`file '${kept[i].filePath.replace(/'/g, "'\\''")}'`);
    concatLines.push(`duration ${durSec.toFixed(4)}`);
  }
  concatLines.push(`file '${kept[kept.length - 1].filePath.replace(/'/g, "'\\''")}'`);
  const concatPath = path.join(tmpDir, "frames.txt");
  fs.writeFileSync(concatPath, concatLines.join("\n") + "\n", "utf8");

  const rawFps = kept.length / Math.max(0.1, target.durationSec);
  const mp4Out = path.join(MEDIA_DIR, `${target.slug}-reel.mp4`);
  let crfUsed = 18;
  let sizeBytes = encodeFromConcat(concatPath, mp4Out, target.durationSec, crfUsed);
  if (sizeBytes > MAX_REEL_BYTES) {
    crfUsed = 20;
    console.log(
      `[reel:${target.slug}] ${(sizeBytes / 1024).toFixed(0)}KB > ${(MAX_REEL_BYTES / 1024).toFixed(0)}KB at crf=18, re-encoding at crf=${crfUsed}`
    );
    sizeBytes = encodeFromConcat(concatPath, mp4Out, target.durationSec, crfUsed);
  }
  console.log(
    `[reel:${target.slug}] ${REC_W}x${REC_H} ${TARGET_FPS}fps crf=${crfUsed} rawFrames=${kept.length} (~${rawFps.toFixed(1)}fps) mp4=${(sizeBytes / 1024).toFixed(1)}KB -> ${path.relative(ROOT, mp4Out)}`
  );

  // Full 1920x1080 crisp posters
  const posterPng = path.join(tmpDir, "poster.png");
  execFileSync(
    FFMPEG_BIN,
    ["-y", "-hide_banner", "-loglevel", "error", "-ss", target.posterAt, "-i", mp4Out, "-vframes", "1", posterPng],
    { stdio: "inherit" }
  );
  await sharp(posterPng)
    .resize(REC_W, REC_H, { fit: "cover" })
    .webp({ quality: 86, effort: 6 })
    .toFile(path.join(MEDIA_DIR, `${target.slug}-poster.webp`));
  await sharp(posterPng)
    .resize(REC_W, REC_H, { fit: "cover" })
    .avif({ quality: 58, effort: 6 })
    .toFile(path.join(MEDIA_DIR, `${target.slug}-poster.avif`));

  // Full 1920x1080 PNG inspection frames
  const checks = target.checkTimes
    ? target.checkTimes.map((t, i) => ({ t, n: String(i + 1) }))
    : [
        { t: "0.8", n: "1" },
        { t: "5.2", n: "2" },
        { t: "9.2", n: "3" },
      ];
  for (const c of checks) {
    const outPng = path.join(CHECK_DIR, `${target.slug}-${c.n}.png`);
    execFileSync(
      FFMPEG_BIN,
      ["-y", "-hide_banner", "-loglevel", "error", "-ss", c.t, "-i", mp4Out, "-vframes", "1", outPng],
      { stdio: "inherit" }
    );
  }
  console.log(`[reel:${target.slug}] 1080p poster + ${checks.length} PNG check frames ready in ${CHECK_DIR}`);

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

fs.mkdirSync(MEDIA_DIR, { recursive: true });
fs.mkdirSync(CHECK_DIR, { recursive: true });

const onlySlugs = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const chromium = loadChromium();
for (const t of TARGET_WORKS) {
  await recordWork(chromium, t, onlySlugs);
}
