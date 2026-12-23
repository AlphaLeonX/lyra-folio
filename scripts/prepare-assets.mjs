import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const LYRA_DIR = path.resolve(ROOT, "..");
const require = createRequire(import.meta.url);
const sharp = require(path.join(LYRA_DIR, "redline-2011", "node_modules", "sharp"));
const PUBLIC_DIR = path.join(ROOT, "public");
const COVERS_DIR = path.join(PUBLIC_DIR, "images", "covers");
const SHOWCASE_DIR = path.join(PUBLIC_DIR, "images", "showcase");
const MEDIA_DIR = path.join(PUBLIC_DIR, "media");
const OG_DIR = path.join(PUBLIC_DIR, "images", "og");
const GENERATED_SPRITE_META = path.join(ROOT, "src", "data", "showcase-media.generated.ts");
const VISION_SCRIPT = path.join(ROOT, "scripts", "vision-matting.swift");
const SPRITE_QA_DIR =
  process.env.SPRITE_QA_DIR ??
  "/Users/leon/.gemini/antigravity-cli/brain/1b09aaa5-f47a-4e2f-b699-41704c48b71a/scratch/sprite-qa";

fs.mkdirSync(COVERS_DIR, { recursive: true });
fs.mkdirSync(SHOWCASE_DIR, { recursive: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });
fs.mkdirSync(OG_DIR, { recursive: true });

const COVER_SOURCES = [
  {
    slug: "fireworks-1999",
    coverSrc: path.join(LYRA_DIR, "fireworks-1999/public/assets/bg/playground_night_fireworks.webp"),
    ogSrc: path.join(LYRA_DIR, "fireworks-1999/public/og-cover.jpg"),
  },
  {
    slug: "still-2008",
    coverSrc: path.join(LYRA_DIR, "still-2008/public/assets/cg/cg_first_sight_sunset.webp"),
    ogSrc: path.join(LYRA_DIR, "still-2008/public/og-cover.jpg"),
  },
  {
    slug: "morse-2009",
    coverSrc: path.join(LYRA_DIR, "morse-2009/public/assets/cg/cg01_dawn_desk.webp"),
    ogSrc: path.join(LYRA_DIR, "morse-2009/public/og-cover.jpg"),
  },
  {
    slug: "redline-2011",
    coverSrc: path.join(LYRA_DIR, "redline-2011/public/assets/bg/cover.webp"),
    ogSrc: path.join(LYRA_DIR, "redline-2011/public/og-cover.jpg"),
  },
];

const CUSTOM_HERO_BACKDROPS = [
  {
    slug: "still-2008",
    src: path.join(LYRA_DIR, "still-2008/public/assets/bg/chongqing_apt_stair_2005.webp"),
  },
  {
    slug: "morse-2009",
    src: path.join(LYRA_DIR, "morse-2009/public/assets/bg/bg_campus_dusk.webp"),
  },
];

const BEAT_STILLS = [
  { slug: "redline-2011", id: "netcafe", src: path.join(LYRA_DIR, "redline-2011/public/assets/cg/cg_ch01_netcafe_thread.webp") },
  { slug: "redline-2011", id: "desk", src: path.join(LYRA_DIR, "redline-2011/public/assets/cg/cg_ch02_desk_memo.webp") },
  { slug: "redline-2011", id: "bookcenter", src: path.join(LYRA_DIR, "redline-2011/public/assets/cg/cg_ch03_bookcenter_meet.webp") },
  { slug: "redline-2011", id: "avenue", src: path.join(LYRA_DIR, "redline-2011/public/assets/cg/cg_ch03_avenue_kneel.webp") },
  { slug: "redline-2011", id: "rural", src: path.join(LYRA_DIR, "redline-2011/public/assets/cg/cg_ch05_rural_door_rain.webp") },
  { slug: "fireworks-1999", id: "desk", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/cg/cg_desk_handhold.webp") },
  { slug: "fireworks-1999", id: "church", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/cg/cg_church_ice.webp") },
  { slug: "fireworks-1999", id: "fireworks", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/cg/cg_fireworks_smile.webp") },
  { slug: "fireworks-1999", id: "station", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/cg/cg_station_farewell.webp") },
  { slug: "still-2008", id: "sunset", src: path.join(LYRA_DIR, "still-2008/public/assets/cg/cg_first_sight_sunset.webp") },
  { slug: "still-2008", id: "nocturne", src: path.join(LYRA_DIR, "still-2008/public/assets/cg/cg_hospital_mp3_nocturne.webp") },
  { slug: "still-2008", id: "crosswalk", src: path.join(LYRA_DIR, "still-2008/public/assets/cg/cg_tuesday_crosswalk_2005.webp") },
  { slug: "still-2008", id: "jersey", src: path.join(LYRA_DIR, "still-2008/public/assets/cg/cg_jersey_cheerleader_2006.webp") },
  { slug: "morse-2009", id: "dawn_desk", src: path.join(LYRA_DIR, "morse-2009/public/assets/cg/cg01_dawn_desk.webp") },
  { slug: "morse-2009", id: "snow_phone", src: path.join(LYRA_DIR, "morse-2009/public/assets/cg/cg02_phone_snow_night.webp") },
  { slug: "morse-2009", id: "snow_call", src: path.join(LYRA_DIR, "morse-2009/public/assets/cg/cg05_snow_call.webp") },
  { slug: "morse-2009", id: "notebook", src: path.join(LYRA_DIR, "morse-2009/public/assets/cg/cg04_her_notebook.webp") },
];

const SHOWCASE_SPRITES = [
  // redline-2011 (already transparent 1050x1400 WebPs)
  { slug: "redline-2011", id: "lin_padded_weary", src: path.join(LYRA_DIR, "redline-2011/public/assets/sprites/lin_padded_weary.webp"), rawSrc: null },
  { slug: "redline-2011", id: "lu_2011_tense", src: path.join(LYRA_DIR, "redline-2011/public/assets/sprites/lu_2011_tense.webp"), rawSrc: null },
  { slug: "redline-2011", id: "zhou_trench_neutral", src: path.join(LYRA_DIR, "redline-2011/public/assets/sprites/zhou_trench_neutral.webp"), rawSrc: null },
  { slug: "redline-2011", id: "ahui_vest_cam", src: path.join(LYRA_DIR, "redline-2011/public/assets/sprites/ahui_vest_cam.webp"), rawSrc: null },
  // fireworks-1999 (raw un-cutout JPGs available for Apple Vision matting)
  { slug: "fireworks-1999", id: "baicai_winter_smile", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/sprites/baicai_winter_smile.webp"), rawSrc: path.join(LYRA_DIR, "fireworks-1999/assets-raw/sprites/baicai_winter_smile.jpg") },
  { slug: "fireworks-1999", id: "baicai_uniform_smile", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/sprites/baicai_uniform_smile.webp"), rawSrc: path.join(LYRA_DIR, "fireworks-1999/assets-raw/sprites/baicai_uniform_smile.jpg") },
  { slug: "fireworks-1999", id: "teacher_lin_autumn_warm", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/sprites/teacher_lin_autumn_warm.webp"), rawSrc: path.join(LYRA_DIR, "fireworks-1999/assets-raw/sprites/teacher_lin_autumn_warm.jpg") },
  { slug: "fireworks-1999", id: "laosi_dorm_grin", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/sprites/laosi_dorm_grin.webp"), rawSrc: path.join(LYRA_DIR, "fireworks-1999/assets-raw/sprites/laosi_dorm_grin.jpg") },
  { slug: "fireworks-1999", id: "candy_cool_smile", src: path.join(LYRA_DIR, "fireworks-1999/public/assets/sprites/candy_cool_smile.webp"), rawSrc: path.join(LYRA_DIR, "fireworks-1999/assets-raw/sprites/candy_cool_smile.jpg") },
  // still-2008 (raw un-cutout JPGs available for Apple Vision matting)
  { slug: "still-2008", id: "her_2005_autumn_smile", src: path.join(LYRA_DIR, "still-2008/public/assets/sprites/her_2005_autumn_smile.webp"), rawSrc: path.join(LYRA_DIR, "still-2008/assets-raw/sprites/her_2005_autumn_smile.jpg") },
  { slug: "still-2008", id: "laoda_casual_bro", src: path.join(LYRA_DIR, "still-2008/public/assets/sprites/laoda_casual_bro.webp"), rawSrc: path.join(LYRA_DIR, "still-2008/assets-raw/sprites/laoda_casual_bro.jpg") },
  { slug: "still-2008", id: "chen_football_grin", src: path.join(LYRA_DIR, "still-2008/public/assets/sprites/chen_football_grin.webp"), rawSrc: path.join(LYRA_DIR, "still-2008/assets-raw/sprites/chen_football_grin.jpg") },
  // morse-2009 (source WebP already has transparent outer edges; two enclosed hair-loop pockets are carved post-resize)
  {
    slug: "morse-2009",
    id: "her_gentle",
    src: path.join(LYRA_DIR, "morse-2009/public/assets/sprites/her_gentle.webp"),
    rawSrc: null,
  },
];

const AUDIO_PREVIEWS = [
  {
    slug: "redline-2011",
    src: path.join(LYRA_DIR, "redline-2011/public/assets/audio/bgm_sparse_piano.mp3"),
    out: path.join(MEDIA_DIR, "redline-2011-preview.mp3"),
    startSec: "4",
  },
  {
    slug: "still-2008",
    src: path.join(LYRA_DIR, "still-2008/public/assets/audio/theme_piano_2015.mp3"),
    out: path.join(MEDIA_DIR, "still-2008-preview.mp3"),
    startSec: "2",
  },
];

const RESPONSIVE_WIDTHS = [
  { width: 640, height: 360, label: "640w" },
  { width: 960, height: 540, label: "960w" },
  { width: 1600, height: 900, label: "1600w" },
];

const BEAT_WIDTHS = [
  { width: 640, height: 360, label: "640w" },
  { width: 1080, height: 608, label: "1080w" },
];

const FFMPEG_BIN = fs.existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg";

function clampByte(n) {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function luma(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function chroma(r, g, b) {
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function clamp01(n) {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

function colorDist(r1, g1, b1, r2, g2, b2) {
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Samples the four 8x8 corner patches of the untouched raw JPG to detect a uniform
 * studio backdrop (pure white or cool/neutral studio gray). Returns null if corners disagree.
 */
function detectUniformStudioBg(rawData, width, height) {
  const patch = Math.min(8, width, height);
  const corners = [
    [0, 0],
    [width - patch, 0],
    [0, height - patch],
    [width - patch, height - patch],
  ];
  const cornerMedians = [];
  const allR = [];
  const allG = [];
  const allB = [];

  for (const [ox, oy] of corners) {
    const rs = [];
    const gs = [];
    const bs = [];
    for (let y = oy; y < oy + patch; y++) {
      for (let x = ox; x < ox + patch; x++) {
        const o = (y * width + x) * 4;
        const r = rawData[o];
        const g = rawData[o + 1];
        const b = rawData[o + 2];
        rs.push(r);
        gs.push(g);
        bs.push(b);
        allR.push(r);
        allG.push(g);
        allB.push(b);
      }
    }
    cornerMedians.push([median(rs), median(gs), median(bs)]);
  }

  const bgR = median(allR);
  const bgG = median(allG);
  const bgB = median(allB);
  for (const [cr, cg, cb] of cornerMedians) {
    if (colorDist(cr, cg, cb, bgR, bgG, bgB) > 15) return null;
  }

  const bgLuma = luma(bgR, bgG, bgB);
  const bgChroma = chroma(bgR, bgG, bgB);
  return {
    bgR,
    bgG,
    bgB,
    bgLuma,
    bgChroma,
    isWhiteBg: bgLuma >= 245 && bgChroma <= 10,
    isCoolBg: bgB - bgR >= 4,
  };
}

function isStudioBgColor(rawData, idx, bg, distMax) {
  const o = idx * 4;
  const r = rawData[o];
  const g = rawData[o + 1];
  const b = rawData[o + 2];
  if (colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB) > distMax) return false;
  if (bg.bgChroma <= 20 && chroma(r, g, b) > bg.bgChroma + 14) return false;
  if (bg.isCoolBg && r - b > 2) return false;
  return true;
}

/**
 * Full studio-backdrop cleanup layered onto Apple Vision's alpha mask using raw JPG RGB:
 * Pass A) Border-connected BFS seeded from Vision transparent area + all 4 image edges
 * Pass B) Outer silhouette Manhattan distance map (capped at 24px)
 * Pass C) Enclosed studio-backdrop pocket detector (hair loops, arm/bag gaps, crown dots)
 * Pass D) Crown hair-notch anti-alias melt + 1-2px newly carved ring un-premultiply + speck cleanup
 */
function carveStudioBackdrop(data, rawData, width, height, bg) {
  const total = width * height;
  const origA = new Uint8Array(total);
  for (let i = 0; i < total; i++) origA[i] = data[i * 4 + 3];

  // Pass A: Border-connected studio-backdrop BFS
  const outerBgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const enqueueOuter = (i) => {
    if (outerBgMask[i]) return;
    outerBgMask[i] = 1;
    if (origA[i] >= 16) data[i * 4 + 3] = 0;
    queue[qTail++] = i;
  };

  for (let i = 0; i < total; i++) {
    if (origA[i] < 16) enqueueOuter(i);
  }
  for (let x = 0; x < width; x++) {
    if (isStudioBgColor(rawData, x, bg, 24)) enqueueOuter(x);
    const bi = (height - 1) * width + x;
    if (isStudioBgColor(rawData, bi, bg, 20)) enqueueOuter(bi);
  }
  for (let y = 0; y < height; y++) {
    const li = y * width;
    if (isStudioBgColor(rawData, li, bg, 24)) enqueueOuter(li);
    const ri = y * width + (width - 1);
    if (isStudioBgColor(rawData, ri, bg, 24)) enqueueOuter(ri);
  }

  let borderCarved = 0;
  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % width;
    const cy = (cur - cx) / width;
    const ns = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < width ? cur + 1 : -1,
      cy > 0 ? cur - width : -1,
      cy + 1 < height ? cur + width : -1,
    ];
    for (const n of ns) {
      if (n < 0 || outerBgMask[n]) continue;
      if (origA[n] < 40 || isStudioBgColor(rawData, n, bg, 30)) {
        outerBgMask[n] = 1;
        if (origA[n] >= 16) {
          data[n * 4 + 3] = 0;
          borderCarved++;
        }
        queue[qTail++] = n;
      }
    }
  }

  // Pass B: Outer silhouette distance map (capped at 24px)
  const distToOuterBg = new Uint8Array(total);
  distToOuterBg.fill(24);
  let dHead = 0;
  let dTail = 0;
  for (let i = 0; i < total; i++) {
    if (outerBgMask[i]) {
      distToOuterBg[i] = 0;
      queue[dTail++] = i;
    }
  }
  while (dHead < dTail) {
    const cur = queue[dHead++];
    const d = distToOuterBg[cur];
    if (d >= 24) continue;
    const cx = cur % width;
    const cy = (cur - cx) / width;
    const ns = [
      cx > 0 ? cur - 1 : -1,
      cx + 1 < width ? cur + 1 : -1,
      cy > 0 ? cur - width : -1,
      cy + 1 < height ? cur + width : -1,
    ];
    for (const n of ns) {
      if (n >= 0 && distToOuterBg[n] > d + 1) {
        distToOuterBg[n] = d + 1;
        queue[dTail++] = n;
      }
    }
  }

  // Pass C: Enclosed studio-backdrop pocket detector
  const carvedMask = new Uint8Array(total);
  const visited = new Uint8Array(total);
  let pocketCount = 0;
  let pocketPixels = 0;
  const seedThr = bg.isWhiteBg ? 14 : 12;
  const expThr = bg.isWhiteBg ? 28 : 20;

  for (let i = 0; i < total; i++) {
    if (outerBgMask[i] || visited[i] || !isStudioBgColor(rawData, i, bg, seedThr)) continue;

    const comp = [i];
    visited[i] = 1;
    for (let k = 0; k < comp.length; k++) {
      const c = comp[k];
      const cx = c % width;
      const cy = (c - cx) / width;
      const ns = [
        cx > 0 ? c - 1 : -1,
        cx + 1 < width ? c + 1 : -1,
        cy > 0 ? c - width : -1,
        cy + 1 < height ? c + width : -1,
      ];
      for (const n of ns) {
        if (n >= 0 && !outerBgMask[n] && !visited[n] && isStudioBgColor(rawData, n, bg, expThr)) {
          visited[n] = 1;
          comp.push(n);
        }
      }
    }

    const area = comp.length;
    if (area < 4 || area > 12000) continue;

    let minY = height;
    let sR = 0;
    let sG = 0;
    let sB = 0;
    let minDist = Infinity;
    let close12 = 0;
    let minOuterDist = 24;
    for (const c of comp) {
      const cy = (c - (c % width)) / width;
      if (cy < minY) minY = cy;
      const o = c * 4;
      const r = rawData[o];
      const g = rawData[o + 1];
      const b = rawData[o + 2];
      sR += r;
      sG += g;
      sB += b;
      const d = colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB);
      if (d < minDist) minDist = d;
      if (d <= 12) close12++;
      if (distToOuterBg[c] < minOuterDist) minOuterDist = distToOuterBg[c];
    }

    const avgD = colorDist(sR / area, sG / area, sB / area, bg.bgR, bg.bgG, bg.bgB);
    const close12Ratio = close12 / area;

    const inComp = new Set(comp);
    const ring = new Set();
    for (const c of comp) {
      const cx = c % width;
      const cy = (c - cx) / width;
      for (let dy = -3; dy <= 3; dy++) {
        const ny = cy + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -3; dx <= 3; dx++) {
          const nx = cx + dx;
          if (nx < 0 || nx >= width) continue;
          const ni = ny * width + nx;
          if (!inComp.has(ni) && !outerBgMask[ni]) ring.add(ni);
        }
      }
    }

    let dark = 0;
    let veryDark = 0;
    let bright = 0;
    let vividRed = 0;
    let sumL = 0;
    for (const ni of ring) {
      const o = ni * 4;
      const r = rawData[o];
      const g = rawData[o + 1];
      const b = rawData[o + 2];
      const l = luma(r, g, b);
      sumL += l;
      if (l < 140) dark++;
      if (l < 110) veryDark++;
      if (l > 215) bright++;
      if (r >= 120 && r - Math.max(g, b) >= 45) vividRed++;
    }

    const rt = ring.size || 1;
    const darkRatio = dark / rt;
    const veryDarkRatio = veryDark / rt;
    const brightRatio = bright / rt;
    const vividRedRatio = vividRed / rt;
    const avgLuma = sumL / rt;

    let shouldCarve = false;
    if (bg.isWhiteBg) {
      const mainPocket =
        area >= 35 &&
        area <= 12000 &&
        brightRatio <= 0.28 &&
        avgLuma <= 165 &&
        darkRatio >= 0.30 &&
        vividRedRatio < 0.45;
      const crownDot =
        area >= 4 &&
        area < 35 &&
        minY < height * 0.32 &&
        minOuterDist <= 14 &&
        veryDarkRatio >= 0.65 &&
        brightRatio <= 0.10;
      shouldCarve = mainPocket || crownDot;
    } else {
      const mainPocket =
        area >= 35 &&
        area <= 12000 &&
        avgD <= 6.5 &&
        close12Ratio >= 0.50 &&
        darkRatio >= 0.75 &&
        brightRatio <= 0.10;
      const crownDot =
        area >= 4 &&
        area < 35 &&
        minY < height * 0.30 &&
        minOuterDist <= 14 &&
        avgD <= 12 &&
        veryDarkRatio >= 0.75 &&
        brightRatio <= 0.08;
      shouldCarve = mainPocket || crownDot;
    }

    if (shouldCarve) {
      pocketCount++;
      pocketPixels += area;
      for (const c of comp) {
        carvedMask[c] = 1;
        data[c * 4 + 3] = 0;
      }
    }
  }

  // Pass C2 (studio-gray backdrops only): targeted enclosed hair-loop slivers & narrow lower crevices
  if (!bg.isWhiteBg) {
    const isHairSliverCand = (i) => {
      const o = i * 4;
      const r = rawData[o];
      const g = rawData[o + 1];
      const b = rawData[o + 2];
      return (
        chroma(r, g, b) <= 20 &&
        r - b <= 10 &&
        (luma(r, g, b) >= 180 || colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB) <= 30)
      );
    };
    const hVisited = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (outerBgMask[i] || carvedMask[i] || hVisited[i] || !isHairSliverCand(i)) continue;
      const comp = [i];
      hVisited[i] = 1;
      for (let k = 0; k < comp.length; k++) {
        const c = comp[k];
        const cx = c % width;
        const cy = (c - cx) / width;
        const ns = [
          cx > 0 ? c - 1 : -1,
          cx + 1 < width ? c + 1 : -1,
          cy > 0 ? c - width : -1,
          cy + 1 < height ? c + width : -1,
        ];
        for (const n of ns) {
          if (n >= 0 && !outerBgMask[n] && !carvedMask[n] && !hVisited[n] && isHairSliverCand(n)) {
            hVisited[n] = 1;
            comp.push(n);
          }
        }
      }
      const area = comp.length;
      if (area < 10 || area > 240) continue;
      let minY = height;
      let minOuterDist = 24;
      for (const c of comp) {
        const cy = (c - (c % width)) / width;
        if (cy < minY) minY = cy;
        if (distToOuterBg[c] < minOuterDist) minOuterDist = distToOuterBg[c];
      }
      if (minY >= height * 0.36 || minOuterDist > 10) continue;
      const inComp = new Set(comp);
      const ring = new Set();
      for (const c of comp) {
        const cx = c % width;
        const cy = (c - cx) / width;
        for (let dy = -3; dy <= 3; dy++) {
          const ny = cy + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -3; dx <= 3; dx++) {
            const nx = cx + dx;
            if (nx < 0 || nx >= width) continue;
            const ni = ny * width + nx;
            if (!inComp.has(ni) && !outerBgMask[ni] && !carvedMask[ni]) ring.add(ni);
          }
        }
      }
      let dark = 0;
      let bright = 0;
      let sumL = 0;
      let sumBR = 0;
      for (const ni of ring) {
        const o = ni * 4;
        const r = rawData[o];
        const g = rawData[o + 1];
        const b = rawData[o + 2];
        const l = luma(r, g, b);
        sumL += l;
        sumBR += b - r;
        if (l < 140) dark++;
        if (l > 215) bright++;
      }
      const rt = ring.size || 1;
      if (dark / rt >= 0.85 && bright / rt <= 0.03 && sumL / rt <= 76 && sumBR / rt <= 8) {
        pocketCount++;
        pocketPixels += area;
        for (const c of comp) {
          carvedMask[c] = 1;
          data[c * 4 + 3] = 0;
        }
      }
    }

    const isLowerCreviceCand = (i) => {
      const o = i * 4;
      const r = rawData[o];
      const g = rawData[o + 1];
      const b = rawData[o + 2];
      return (
        colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB) <= 24 &&
        chroma(r, g, b) <= 18 &&
        r - b <= 5
      );
    };
    const cVisited = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (outerBgMask[i] || carvedMask[i] || cVisited[i] || !isLowerCreviceCand(i)) continue;
      const comp = [i];
      cVisited[i] = 1;
      for (let k = 0; k < comp.length; k++) {
        const c = comp[k];
        const cx = c % width;
        const cy = (c - cx) / width;
        const ns = [
          cx > 0 ? c - 1 : -1,
          cx + 1 < width ? c + 1 : -1,
          cy > 0 ? c - width : -1,
          cy + 1 < height ? c + width : -1,
        ];
        for (const n of ns) {
          if (n >= 0 && !outerBgMask[n] && !carvedMask[n] && !cVisited[n] && isLowerCreviceCand(n)) {
            cVisited[n] = 1;
            comp.push(n);
          }
        }
      }
      const area = comp.length;
      if (area < 40 || area > 320) continue;
      let minY = height;
      let minDist = Infinity;
      let sR = 0;
      let sG = 0;
      let sB = 0;
      for (const c of comp) {
        const cy = (c - (c % width)) / width;
        if (cy < minY) minY = cy;
        const o = c * 4;
        const r = rawData[o];
        const g = rawData[o + 1];
        const b = rawData[o + 2];
        sR += r;
        sG += g;
        sB += b;
        const d = colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB);
        if (d < minDist) minDist = d;
      }
      if (minY < height * 0.50 || minDist > 8) continue;
      const avgD = colorDist(sR / area, sG / area, sB / area, bg.bgR, bg.bgG, bg.bgB);
      if (avgD > 14) continue;
      const inComp = new Set(comp);
      const ring = new Set();
      for (const c of comp) {
        const cx = c % width;
        const cy = (c - cx) / width;
        for (let dy = -3; dy <= 3; dy++) {
          const ny = cy + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -3; dx <= 3; dx++) {
            const nx = cx + dx;
            if (nx < 0 || nx >= width) continue;
            const ni = ny * width + nx;
            if (!inComp.has(ni) && !outerBgMask[ni] && !carvedMask[ni]) ring.add(ni);
          }
        }
      }
      let dark = 0;
      let bright = 0;
      let sumBR = 0;
      for (const ni of ring) {
        const o = ni * 4;
        const r = rawData[o];
        const g = rawData[o + 1];
        const b = rawData[o + 2];
        const l = luma(r, g, b);
        sumBR += b - r;
        if (l < 140) dark++;
        if (l > 215) bright++;
      }
      const rt = ring.size || 1;
      if (dark / rt >= 0.60 && bright / rt <= 0.14 && sumBR / rt <= 8) {
        pocketCount++;
        const ext = [...comp];
        const extSeen = new Set(comp);
        const canExtend = (i) => {
          const o = i * 4;
          const r = rawData[o];
          const g = rawData[o + 1];
          const b = rawData[o + 2];
          return (
            luma(r, g, b) >= 180 &&
            chroma(r, g, b) <= 16 &&
            r - b <= 11 &&
            colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB) <= 34
          );
        };
        for (let k = 0; k < ext.length && ext.length < 480; k++) {
          const c = ext[k];
          const cx = c % width;
          const cy = (c - cx) / width;
          const ns = [
            cx > 0 ? c - 1 : -1,
            cx + 1 < width ? c + 1 : -1,
            cy > 0 ? c - width : -1,
            cy + 1 < height ? c + width : -1,
          ];
          for (const n of ns) {
            if (n >= 0 && !outerBgMask[n] && !carvedMask[n] && !extSeen.has(n) && canExtend(n)) {
              extSeen.add(n);
              ext.push(n);
            }
          }
        }
        pocketPixels += ext.length;
        for (const c of ext) {
          carvedMask[c] = 1;
          data[c * 4 + 3] = 0;
        }
      }
    }
  }

  // Pass D: Anti-aliased spiky crown hair-notch melt (2 iterations)
  const allBgMask = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (outerBgMask[i] || carvedMask[i]) allBgMask[i] = 1;
  }

  const maxCrownY = Math.floor(height * 0.32);
  let crownMelted = 0;
  for (let iter = 0; iter < 2; iter++) {
    const toMelt = [];
    for (let y = 0; y < maxCrownY; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (allBgMask[idx] || distToOuterBg[idx] > 14) continue;
        const o = idx * 4;
        const r = rawData[o];
        const g = rawData[o + 1];
        const b = rawData[o + 2];
        if (r - b >= 14) continue;
        const isNeutralBackdrop = bg.isWhiteBg
          ? luma(r, g, b) >= 165 && chroma(r, g, b) <= 22
          : colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB) <= 45 && chroma(r, g, b) <= 22;
        if (!isNeutralBackdrop) continue;

        let bgN = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            if (allBgMask[ny * width + nx]) bgN++;
          }
        }
        if (bgN < 2) continue;

        let darkHair = 0;
        for (let dy = -2; dy <= 2; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -2; dx <= 2; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            const no = (ny * width + nx) * 4;
            if (luma(rawData[no], rawData[no + 1], rawData[no + 2]) < 110) darkHair++;
          }
        }
        if (darkHair >= 2) toMelt.push(idx);
      }
    }
    for (const idx of toMelt) {
      allBgMask[idx] = 1;
      data[idx * 4 + 3] = 0;
      crownMelted++;
    }
  }

  // Newly carved pixels (relative to Vision mask) get 1-ring & 2-ring studio-backdrop dehalo
  const newlyCarved = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (allBgMask[i] && origA[i] >= 16) newlyCarved[i] = 1;
  }

  const ring1 = new Uint8Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (allBgMask[idx] || origA[idx] < 16) continue;
      let hit = 0;
      for (let dy = -1; dy <= 1 && !hit; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          if (newlyCarved[ny * width + nx]) {
            hit = 1;
            break;
          }
        }
      }
      if (hit) ring1[idx] = 1;
    }
  }

  const ring2 = new Uint8Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (allBgMask[idx] || origA[idx] < 16 || ring1[idx]) continue;
      let hit = 0;
      for (let dy = -1; dy <= 1 && !hit; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          if (ring1[ny * width + nx]) {
            hit = 1;
            break;
          }
        }
      }
      if (hit) ring2[idx] = 1;
    }
  }

  const applyRingDehalo = (idx, ringMax, chromaMax) => {
    const o = idx * 4;
    const r = rawData[o];
    const g = rawData[o + 1];
    const b = rawData[o + 2];
    const cd = colorDist(r, g, b, bg.bgR, bg.bgG, bg.bgB);
    if (cd >= ringMax) return;
    if (bg.bgChroma <= 20 && chroma(r, g, b) >= chromaMax) return;
    if (bg.isCoolBg && r - b > 4) return;
    const t = clamp01((cd - 24) / (ringMax - 24));
    if (t < 0.08) {
      data[o + 3] = 0;
      return;
    }
    data[o] = clampByte((r - (1 - t) * bg.bgR) / t);
    data[o + 1] = clampByte((g - (1 - t) * bg.bgG) / t);
    data[o + 2] = clampByte((b - (1 - t) * bg.bgB) / t);
    data[o + 3] = Math.min(data[o + 3], Math.round(t * 255));
  };

  for (let i = 0; i < total; i++) {
    if (ring1[i]) applyRingDehalo(i, 68, 34);
    else if (ring2[i]) applyRingDehalo(i, 46, 24);
  }

  // 1-pass detached bright speck cleaner
  const postA = new Uint8Array(total);
  for (let i = 0; i < total; i++) postA[i] = data[i * 4 + 3];
  let specks = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (postA[idx] === 0) continue;
      const o = idx * 4;
      if (luma(data[o], data[o + 1], data[o + 2]) <= 135 || chroma(data[o], data[o + 1], data[o + 2]) >= 24) {
        continue;
      }
      let solidNeighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (postA[(y + dy) * width + (x + dx)] >= 200) solidNeighbors++;
        }
      }
      if (solidNeighbors <= 2) {
        data[o + 3] = 0;
        specks++;
      }
    }
  }

  return { borderCarved, pocketCount, pocketPixels, crownMelted, specks };
}

/**
 * Carves two enclosed neutral-white hair-loop pockets and trims the faint dotted
 * outer-right hair halo on the resized 614x960 `morse-2009/her_gentle` sprite.
 */
function carveMorseHairPockets(data, width, height) {
  const orig = Buffer.from(data);
  const isNeutralWhite = (i, rMin = 185, spreadMax = 38) => {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 20) return false;
    return r >= rMin && g >= rMin && b >= rMin && Math.max(r, g, b) - Math.min(r, g, b) <= spreadMax;
  };
  const zones = [
    { minX: 128, maxX: 162, minY: 280, maxY: 392, seedR: 185, spread: 40 },
    { minX: 460, maxX: 494, minY: 255, maxY: 342, seedR: 185, spread: 40 },
  ];
  const carved = new Uint8Array(width * height);
  let totalCarved = 0;

  for (const z of zones) {
    const q = [];
    for (let y = z.minY; y <= z.maxY; y++) {
      for (let x = z.minX; x <= z.maxX; x++) {
        const idx = y * width + x;
        if (!carved[idx] && isNeutralWhite(idx * 4, 220, 28)) {
          carved[idx] = 1;
          q.push(idx);
        }
      }
    }
    for (let k = 0; k < q.length; k++) {
      const cur = q[k];
      const cx = cur % width;
      const cy = (cur / width) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < z.minX - 4 || nx > z.maxX + 4 || ny < z.minY - 4 || ny > z.maxY + 4) continue;
        const nidx = ny * width + nx;
        if (carved[nidx]) continue;
        if (isNeutralWhite(nidx * 4, z.seedR, z.spread)) {
          carved[nidx] = 1;
          q.push(nidx);
        }
      }
    }
    totalCarved += q.length;
  }

  let edgeDefringed = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const i = idx * 4;
      if (carved[idx]) {
        data[i + 3] = 0;
        continue;
      }
      const adj = carved[idx - 1] || carved[idx + 1] || carved[idx - width] || carved[idx + width];
      if (adj && data[i + 3] > 0) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        if (lum > 105 && spread < 45) {
          const t = Math.min(1, Math.max(0, (lum - 85) / 140));
          data[i + 3] = Math.round(data[i + 3] * (1 - t * 0.92));
          data[i] = Math.round(r * (1 - t) + 45 * t);
          data[i + 1] = Math.round(g * (1 - t) + 37 * t);
          data[i + 2] = Math.round(b * (1 - t) + 32 * t);
          edgeDefringed++;
        }
      }
    }
  }

  let outerFringe = 0;
  for (let y = 180; y < 370; y++) {
    for (let x = 468; x < 515; x++) {
      const idx = y * width + x;
      if (carved[idx]) continue;
      const i = idx * 4;
      const a = data[i + 3];
      if (a > 0) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        let nearTrans = false;
        for (let dy = -2; dy <= 2 && !nearTrans; dy++) {
          for (let dx = -2; dx <= 2 && !nearTrans; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < width && ny >= 0 && ny < height && orig[(ny * width + nx) * 4 + 3] < 40) {
              nearTrans = true;
            }
          }
        }
        if (nearTrans && lum > 115 && spread < 40) {
          if (a < 180 || lum > 165) {
            data[i + 3] = Math.round(a * Math.max(0, 1 - (lum - 115) / 80));
          }
          data[i] = Math.round(Math.min(r, 70));
          data[i + 1] = Math.round(Math.min(g, 58));
          data[i + 2] = Math.round(Math.min(b, 50));
          outerFringe++;
        }
      }
    }
  }

  return { totalCarved, edgeDefringed, outerFringe };
}

/**
 * Removes white/gray matting fringes from RGBA pixel buffer in-place:
 * 1) Snap faint alpha haze (a <= 12 -> 0)
 * 2) Studio-backdrop un-premultiply + local opaque foreground color decontamination
 * 3) 1-2px boundary dark-hair backdrop-fringe cleanup
 * 4) 6-pass RGB dilation into transparent region (keeps a === 0 strictly zero)
 */
function decontaminateAndDilateRgba(data, width, height, bgRgb = [255, 255, 255]) {
  const [bgR, bgG, bgB] = bgRgb;
  const total = width * height;
  const orig = new Uint8ClampedArray(data);

  // 1. Snap faint haze
  for (let i = 0; i < total; i++) {
    const off = i * 4;
    if (orig[off + 3] <= 12) {
      orig[off + 3] = 0;
      data[off + 3] = 0;
    }
  }

  let decontamCount = 0;
  let fringeCount = 0;

  // 2. Semi-transparent edge color decontamination
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const off = idx * 4;
      const a = orig[off + 3];
      if (a <= 12 || a >= 245) continue;

      let wSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      const yMin = Math.max(0, y - 4);
      const yMax = Math.min(height - 1, y + 4);
      const xMin = Math.max(0, x - 4);
      const xMax = Math.min(width - 1, x + 4);

      for (let ny = yMin; ny <= yMax; ny++) {
        for (let nx = xMin; nx <= xMax; nx++) {
          const dx = nx - x;
          const dy = ny - y;
          const d2 = dx * dx + dy * dy;
          if (d2 === 0 || d2 > 16) continue;
          const nOff = (ny * width + nx) * 4;
          if (orig[nOff + 3] >= 240) {
            const w = 1 / Math.sqrt(d2);
            wSum += w;
            rSum += orig[nOff] * w;
            gSum += orig[nOff + 1] * w;
            bSum += orig[nOff + 2] * w;
          }
        }
      }

      if (wSum === 0) continue;
      const fgR = rSum / wSum;
      const fgG = gSum / wSum;
      const fgB = bSum / wSum;
      const fgL = luma(fgR, fgG, fgB);

      const r = orig[off];
      const g = orig[off + 1];
      const b = orig[off + 2];
      const pL = luma(r, g, b);
      const pC = chroma(r, g, b);
      const alpha = a / 255;

      if (alpha < 0.45 || (pL > 155 && pC < 32 && fgL < 125)) {
        data[off] = clampByte(fgR);
        data[off + 1] = clampByte(fgG);
        data[off + 2] = clampByte(fgB);
        if (pL > 175 && pC < 26 && fgL < 95) {
          data[off + 3] = Math.round(a * 0.45);
        }
        decontamCount++;
      } else {
        const uR = clampByte((r - (1 - alpha) * bgR) / alpha);
        const uG = clampByte((g - (1 - alpha) * bgG) / alpha);
        const uB = clampByte((b - (1 - alpha) * bgB) / alpha);
        data[off] = clampByte(uR * 0.5 + fgR * 0.5);
        data[off + 1] = clampByte(uG * 0.5 + fgG * 0.5);
        data[off + 2] = clampByte(uB * 0.5 + fgB * 0.5);
        decontamCount++;
      }
    }
  }

  // 3. 1-2px opaque boundary dark-hair backdrop-fringe cleanup
  const nearTrans = new Uint8Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (orig[idx * 4 + 3] < 40) continue;
      let hit = 0;
      const yMin = Math.max(0, y - 2);
      const yMax = Math.min(height - 1, y + 2);
      const xMin = Math.max(0, x - 2);
      const xMax = Math.min(width - 1, x + 2);
      for (let ny = yMin; ny <= yMax && !hit; ny++) {
        for (let nx = xMin; nx <= xMax; nx++) {
          if (orig[(ny * width + nx) * 4 + 3] < 40) {
            hit = 1;
            break;
          }
        }
      }
      nearTrans[idx] = hit;
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (!nearTrans[idx]) continue;
      const off = idx * 4;
      const a = orig[off + 3];
      if (a < 140) continue;
      const r = orig[off];
      const g = orig[off + 1];
      const b = orig[off + 2];
      const pL = luma(r, g, b);
      const isFringeTint =
        (pL > 135 && chroma(r, g, b) < 34) || colorDist(r, g, b, bgR, bgG, bgB) < 55;
      if (!isFringeTint) continue;

      let wSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      const yMin = Math.max(0, y - 6);
      const yMax = Math.min(height - 1, y + 6);
      const xMin = Math.max(0, x - 6);
      const xMax = Math.min(width - 1, x + 6);
      for (let ny = yMin; ny <= yMax; ny++) {
        for (let nx = xMin; nx <= xMax; nx++) {
          const d2 = (nx - x) * (nx - x) + (ny - y) * (ny - y);
          if (d2 < 9 || d2 > 36) continue;
          const nOff = (ny * width + nx) * 4;
          if (orig[nOff + 3] >= 245) {
            const w = 1 / Math.sqrt(d2);
            wSum += w;
            rSum += orig[nOff] * w;
            gSum += orig[nOff + 1] * w;
            bSum += orig[nOff + 2] * w;
          }
        }
      }
      if (wSum === 0) continue;
      const inR = rSum / wSum;
      const inG = gSum / wSum;
      const inB = bSum / wSum;
      if (luma(inR, inG, inB) < 95) {
        data[off] = clampByte(inR);
        data[off + 1] = clampByte(inG);
        data[off + 2] = clampByte(inB);
        data[off + 3] = Math.round(a * (pL > 180 ? 0.35 : 0.6));
        fringeCount++;
      }
    }
  }

  // 4. 6-pass RGB dilation into transparent region (keeps a === 0 strictly zero)
  const valid = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (data[i * 4 + 3] > 0) valid[i] = 1;
  }

  for (let pass = 0; pass < 6; pass++) {
    const nextValid = new Uint8Array(valid);
    const changes = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (valid[idx]) continue;
        let cnt = 0;
        let rs = 0;
        let gs = 0;
        let bs = 0;
        const yMin = Math.max(0, y - 1);
        const yMax = Math.min(height - 1, y + 1);
        const xMin = Math.max(0, x - 1);
        const xMax = Math.min(width - 1, x + 1);
        for (let ny = yMin; ny <= yMax; ny++) {
          for (let nx = xMin; nx <= xMax; nx++) {
            const nIdx = ny * width + nx;
            if (!valid[nIdx]) continue;
            const nOff = nIdx * 4;
            rs += data[nOff];
            gs += data[nOff + 1];
            bs += data[nOff + 2];
            cnt++;
          }
        }
        if (cnt > 0) {
          changes.push(idx, Math.round(rs / cnt), Math.round(gs / cnt), Math.round(bs / cnt));
          nextValid[idx] = 1;
        }
      }
    }
    for (let j = 0; j < changes.length; j += 4) {
      const off = changes[j] * 4;
      data[off] = changes[j + 1];
      data[off + 1] = changes[j + 2];
      data[off + 2] = changes[j + 3];
    }
    valid.set(nextValid);
  }

  return { decontamCount, fringeCount };
}

function measureBrightEdgePct(data) {
  let semi = 0;
  let bright = 0;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a > 5 && a < 245) {
      semi++;
      if (luma(data[i], data[i + 1], data[i + 2]) > 180) bright++;
    }
  }
  return semi ? ((bright / semi) * 100).toFixed(1) : "0.0";
}

async function generateCoversAndOgs() {
  if (process.env.SPRITES_ONLY === "1") return;
  let avifSupported = true;
  for (const item of COVER_SOURCES) {
    if (!fs.existsSync(item.coverSrc)) {
      throw new Error(`Missing cover source: ${item.coverSrc}`);
    }
    const outCover = path.join(COVERS_DIR, `${item.slug}.webp`);
    await sharp(item.coverSrc)
      .resize(1600, 900, { fit: "cover", position: "attention" })
      .webp({ quality: 82, effort: 5 })
      .toFile(outCover);

    const sizeLog = [];
    for (const tier of RESPONSIVE_WIDTHS) {
      const webpOut = path.join(COVERS_DIR, `${item.slug}-${tier.label}.webp`);
      await sharp(item.coverSrc)
        .resize(tier.width, tier.height, { fit: "cover", position: "attention" })
        .webp({ quality: tier.width <= 640 ? 76 : 78, effort: 6 })
        .toFile(webpOut);
      sizeLog.push(`${tier.label}.webp=${(fs.statSync(webpOut).size / 1024).toFixed(0)}KB`);

      if (avifSupported) {
        const avifOut = path.join(COVERS_DIR, `${item.slug}-${tier.label}.avif`);
        try {
          await sharp(item.coverSrc)
            .resize(tier.width, tier.height, { fit: "cover", position: "attention" })
            .avif({ quality: tier.width <= 640 ? 44 : tier.width <= 960 ? 46 : 48, effort: 6 })
            .toFile(avifOut);
          sizeLog.push(`${tier.label}.avif=${(fs.statSync(avifOut).size / 1024).toFixed(0)}KB`);
        } catch (err) {
          avifSupported = false;
          console.warn(`[asset] AVIF unsupported, degrading to WebP-only srcset: ${String(err)}`);
        }
      }
    }

    const outOg = path.join(OG_DIR, `${item.slug}.jpg`);
    if (item.ogSrc && fs.existsSync(item.ogSrc)) {
      await sharp(item.ogSrc)
        .resize(1200, 630, { fit: "cover", position: "centre" })
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(outOg);
    } else {
      await sharp(item.coverSrc)
        .resize(1200, 630, { fit: "cover", position: "centre" })
        .modulate({ saturation: 0.72, brightness: 0.9 })
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(outOg);
    }
    const coverKb = (fs.statSync(outCover).size / 1024).toFixed(1);
    const ogKb = (fs.statSync(outOg).size / 1024).toFixed(1);
    console.log(`[asset] ${item.slug}: fallback=${coverKb}KB og=${ogKb}KB | ${sizeLog.join(" ")}`);
  }
}

async function generateShowcaseSpritesAndQa() {
  fs.mkdirSync(SPRITE_QA_DIR, { recursive: true });
  const visionTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lyra-vision-"));
  const visionMap = new Map();

  // Batch-run Apple Vision neural matting on all sprites with raw un-cutout JPG sources
  const visionArgs = [];
  for (const item of SHOWCASE_SPRITES) {
    if (item.rawSrc && fs.existsSync(item.rawSrc)) {
      const outPng = path.join(visionTmpDir, `${item.slug}__${item.id}.png`);
      visionArgs.push(item.rawSrc, outPng);
      visionMap.set(`${item.slug}/${item.id}`, outPng);
    }
  }

  if (visionArgs.length > 0 && fs.existsSync(VISION_SCRIPT)) {
    console.log(`[vision] running Apple Vision matting on ${visionArgs.length / 2} raw sprites...`);
    execFileSync("swift", [VISION_SCRIPT, ...visionArgs], { stdio: "inherit" });
  }

  const spriteDims = {};
  const closeUpTargets = new Set([
    "still-2008/her_2005_autumn_smile",
    "still-2008/laoda_casual_bro",
    "still-2008/chen_football_grin",
    "redline-2011/lin_padded_weary",
    "redline-2011/lu_2011_tense",
    "fireworks-1999/baicai_winter_smile",
    "fireworks-1999/baicai_uniform_smile",
    "fireworks-1999/teacher_lin_autumn_warm",
    "fireworks-1999/laosi_dorm_grin",
    "fireworks-1999/candy_cool_smile",
    "morse-2009/her_gentle",
  ]);
  const lowerBodyTargets = new Set([
    "still-2008/her_2005_autumn_smile",
    "still-2008/laoda_casual_bro",
    "fireworks-1999/candy_cool_smile",
    "morse-2009/her_gentle",
  ]);

  for (const item of SHOWCASE_SPRITES) {
    const key = `${item.slug}/${item.id}`;
    const visionOut = visionMap.get(key);
    const inputPath = visionOut && fs.existsSync(visionOut) ? visionOut : item.src;
    const mode = inputPath === visionOut ? "vision" : "source-webp";

    if (!fs.existsSync(inputPath)) {
      throw new Error(`Missing sprite source: ${inputPath}`);
    }

    const dir = path.join(SHOWCASE_DIR, item.slug);
    fs.mkdirSync(dir, { recursive: true });

    const { data, info } = await sharp(inputPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const beforeBright = measureBrightEdgePct(data);
    let carvedLog = "";
    let bgRgb = [255, 255, 255];
    if (mode === "vision" && item.rawSrc && fs.existsSync(item.rawSrc)) {
      const rawBufObj = await sharp(item.rawSrc)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      if (rawBufObj.info.width === info.width && rawBufObj.info.height === info.height) {
        const bg = detectUniformStudioBg(rawBufObj.data, info.width, info.height);
        if (bg) {
          bgRgb = [bg.bgR, bg.bgG, bg.bgB];
          const res = carveStudioBackdrop(data, rawBufObj.data, info.width, info.height, bg);
          carvedLog = ` bg=[${bgRgb.join(",")}] border=${res.borderCarved} pockets=${res.pocketCount}(${res.pocketPixels}px) crown=${res.crownMelted} specks=${res.specks}`;
        }
      }
    }
    const { decontamCount, fringeCount } = decontaminateAndDilateRgba(data, info.width, info.height, bgRgb);
    const afterBright = measureBrightEdgePct(data);

    let trimmedBuf = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 })
      .resize({ height: 960, withoutEnlargement: true })
      .png()
      .toBuffer();

    const meta = await sharp(trimmedBuf).metadata();
    const width = meta.width ?? 380;
    const height = meta.height ?? 960;

    if (key === "morse-2009/her_gentle" && width === 614 && height === 960) {
      const postRaw = await sharp(trimmedBuf).ensureAlpha().raw().toBuffer();
      const postStats = carveMorseHairPockets(postRaw, width, height);
      carvedLog += ` morseHairPockets=${postStats.totalCarved} defringed=${postStats.edgeDefringed} outer=${postStats.outerFringe}`;
      trimmedBuf = await sharp(postRaw, {
        raw: { width, height, channels: 4 },
      })
        .png()
        .toBuffer();
    }

    const webpOut = path.join(dir, `sprite-${item.id}.webp`);
    const avifOut = path.join(dir, `sprite-${item.id}.avif`);
    await sharp(trimmedBuf)
      .webp({ quality: 86, alphaQuality: 96, effort: 6 })
      .toFile(webpOut);
    await sharp(trimmedBuf)
      .avif({ quality: 55, effort: 6, chromaSubsampling: "4:4:4" })
      .toFile(avifOut);

    const encodedQaBuf = await sharp(avifOut).ensureAlpha().png().toBuffer();

    spriteDims[key] = { width, height };
    console.log(
      `[showcase-sprite] ${key} (${mode}): ${width}x${height} avif=${(fs.statSync(avifOut).size / 1024).toFixed(1)}KB webp=${(fs.statSync(webpOut).size / 1024).toFixed(1)}KB | brightEdge ${beforeBright}%->${afterBright}%${carvedLog} decontam=${decontamCount} fringe=${fringeCount}`
    );

    // Emit dark-backdrop (#1a1614) full QA composite from actual encoded AVIF
    const qaW = Math.max(width + 48, 360);
    const qaH = height + 48;
    await sharp({
      create: { width: qaW, height: qaH, channels: 4, background: { r: 26, g: 22, b: 20, alpha: 1 } },
    })
      .composite([{ input: encodedQaBuf, left: Math.round((qaW - width) / 2), top: 24 }])
      .png()
      .toFile(path.join(SPRITE_QA_DIR, `${item.slug}__${item.id}.png`));

    // Emit 1:1 head/hair close-up QA crop from actual encoded AVIF
    if (closeUpTargets.has(key)) {
      const cropH = Math.min(height, 460);
      const cropW = Math.min(width, 460);
      const cropBuf = await sharp(encodedQaBuf)
        .extract({ left: Math.max(0, Math.round((width - cropW) / 2)), top: 0, width: cropW, height: cropH })
        .toBuffer();
      const bgColor = key === "still-2008/her_2005_autumn_smile"
        ? path.join(LYRA_DIR, "still-2008/public/assets/bg/chongqing_apt_stair_2005.webp")
        : null;

      if (bgColor && fs.existsSync(bgColor)) {
        const bgCrop = await sharp(bgColor)
          .resize(960, 540, { fit: "cover" })
          .extract({ left: 250, top: 40, width: cropW, height: cropH })
          .toBuffer();
        await sharp(bgCrop)
          .composite([{ input: cropBuf, left: 0, top: 0 }])
          .png()
          .toFile(path.join(SPRITE_QA_DIR, `closeup__${item.slug}__${item.id}.png`));
      } else {
        await sharp({
          create: { width: cropW + 40, height: cropH + 20, channels: 4, background: { r: 26, g: 22, b: 20, alpha: 1 } },
        })
          .composite([{ input: cropBuf, left: 20, top: 10 }])
          .png()
          .toFile(path.join(SPRITE_QA_DIR, `closeup__${item.slug}__${item.id}.png`));
      }
    }

    // Emit 1:1 lower-body/hand/thigh close-up QA crop from actual encoded AVIF
    if (lowerBodyTargets.has(key)) {
      const lTop = Math.round(height * 0.45);
      const lH = height - lTop;
      const lBuf = await sharp(encodedQaBuf)
        .extract({ left: 0, top: lTop, width, height: lH })
        .toBuffer();
      await sharp({
        create: { width: width + 40, height: lH + 40, channels: 4, background: { r: 26, g: 22, b: 20, alpha: 1 } },
      })
        .composite([{ input: lBuf, left: 20, top: 20 }])
        .png()
        .toFile(path.join(SPRITE_QA_DIR, `lower__${item.slug}__${item.id}.png`));
    }
  }

  fs.rmSync(visionTmpDir, { recursive: true, force: true });

  const tsLines = [
    "// Auto-generated by scripts/prepare-assets.mjs — exact Retina trimmed sprite dimensions",
    "export const SPRITE_DIMS: Record<string, { width: number; height: number }> = {",
    ...Object.entries(spriteDims).map(
      ([k, v]) => `  "${k}": { width: ${v.width}, height: ${v.height} },`
    ),
    "};",
    "",
  ];
  fs.writeFileSync(GENERATED_SPRITE_META, tsLines.join("\n"), "utf8");
  console.log(`[showcase-meta] wrote ${path.relative(ROOT, GENERATED_SPRITE_META)}`);
}

async function generateShowcaseAssets() {
  if (process.env.SPRITES_ONLY !== "1") {
    for (const item of CUSTOM_HERO_BACKDROPS) {
      if (!fs.existsSync(item.src)) {
        throw new Error(`Missing custom hero backdrop source: ${item.src}`);
      }
      const dir = path.join(SHOWCASE_DIR, item.slug);
      fs.mkdirSync(dir, { recursive: true });
      const outFallback = path.join(dir, "hero-bg.webp");
      await sharp(item.src)
        .resize(1600, 900, { fit: "cover", position: "centre" })
        .webp({ quality: 82, effort: 5 })
        .toFile(outFallback);

      const log = [];
      for (const tier of RESPONSIVE_WIDTHS) {
        const webpOut = path.join(dir, `hero-bg-${tier.label}.webp`);
        const avifOut = path.join(dir, `hero-bg-${tier.label}.avif`);
        await sharp(item.src)
          .resize(tier.width, tier.height, { fit: "cover", position: "centre" })
          .webp({ quality: tier.width <= 640 ? 76 : 78, effort: 6 })
          .toFile(webpOut);
        await sharp(item.src)
          .resize(tier.width, tier.height, { fit: "cover", position: "centre" })
          .avif({ quality: tier.width <= 640 ? 44 : tier.width <= 960 ? 46 : 48, effort: 6 })
          .toFile(avifOut);
        log.push(`${tier.label}.webp=${(fs.statSync(webpOut).size / 1024).toFixed(0)}KB`);
        log.push(`${tier.label}.avif=${(fs.statSync(avifOut).size / 1024).toFixed(0)}KB`);
      }
      console.log(`[showcase-hero] ${item.slug}: ${log.join(" ")}`);
    }

    for (const item of BEAT_STILLS) {
      if (!fs.existsSync(item.src)) {
        throw new Error(`Missing beat still source: ${item.src}`);
      }
      const dir = path.join(SHOWCASE_DIR, item.slug);
      fs.mkdirSync(dir, { recursive: true });
      const log = [];
      for (const tier of BEAT_WIDTHS) {
        const webpOut = path.join(dir, `${item.id}-${tier.label}.webp`);
        const avifOut = path.join(dir, `${item.id}-${tier.label}.avif`);
        await sharp(item.src)
          .resize(tier.width, tier.height, { fit: "cover", position: "centre" })
          .webp({ quality: tier.width <= 640 ? 76 : 78, effort: 6 })
          .toFile(webpOut);
        await sharp(item.src)
          .resize(tier.width, tier.height, { fit: "cover", position: "centre" })
          .avif({ quality: tier.width <= 640 ? 46 : 48, effort: 6 })
          .toFile(avifOut);
        log.push(`${tier.label}.webp=${(fs.statSync(webpOut).size / 1024).toFixed(0)}KB`);
        log.push(`${tier.label}.avif=${(fs.statSync(avifOut).size / 1024).toFixed(0)}KB`);
      }
      console.log(`[showcase-beat] ${item.slug}/${item.id}: ${log.join(" ")}`);
    }
  }

  await generateShowcaseSpritesAndQa();

  if (process.env.SPRITES_ONLY !== "1") {
    for (const item of AUDIO_PREVIEWS) {
      if (!fs.existsSync(item.src)) {
        if (fs.existsSync(item.out)) {
          console.log(`[audio] source missing, keeping existing ${path.basename(item.out)}`);
          continue;
        }
        throw new Error(`Missing audio source: ${item.src}`);
      }
      execFileSync(
        FFMPEG_BIN,
        [
          "-y",
          "-hide_banner",
          "-loglevel",
          "error",
          "-ss",
          item.startSec,
          "-t",
          "20",
          "-i",
          item.src,
          "-af",
          "afade=t=in:st=0:d=1.0,afade=t=out:st=18.2:d=1.8",
          "-c:a",
          "libmp3lame",
          "-b:a",
          "64k",
          "-ac",
          "2",
          "-map_metadata",
          "-1",
          item.out,
        ],
        { stdio: "inherit" }
      );
      const bytes = fs.statSync(item.out).size;
      console.log(`[audio] ${path.basename(item.out)}: ${(bytes / 1024).toFixed(1)}KB`);
      if (bytes > 250 * 1024) {
        throw new Error(`Audio preview exceeds 250KB cap: ${path.basename(item.out)} is ${bytes} bytes`);
      }
    }
  }
}

async function generateCollectionOg() {
  if (process.env.SPRITES_ONLY === "1") return;
  const thumbW = 240;
  const thumbH = 135;
  const gap = 20;
  const totalW = thumbW * 4 + gap * 3;
  const startX = Math.round((1200 - totalW) / 2);
  const thumbY = 382;

  const t1 = await sharp(path.join(COVERS_DIR, "fireworks-1999.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();
  const t2 = await sharp(path.join(COVERS_DIR, "still-2008.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();
  const t3 = await sharp(path.join(COVERS_DIR, "morse-2009.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();
  const t4 = await sharp(path.join(COVERS_DIR, "redline-2011.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();

  const overlaySvg = Buffer.from(`
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="50%" cy="22%" r="60%">
      <stop offset="0%" stop-color="#e2a857" stop-opacity="0.11"/>
      <stop offset="55%" stop-color="#7ca3c8" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#0c0d0e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0c0d0e"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="34" y="34" width="1132" height="562" fill="none" stroke="rgba(242,239,233,0.14)" stroke-width="1"/>
  <line x1="96" y1="98" x2="1104" y2="98" stroke="rgba(242,239,233,0.10)" stroke-width="1"/>

  <text x="96" y="79" fill="#a9a49a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" letter-spacing="4">YAOLOGY UNIVERSE · ORBIT IV</text>
  <text x="1104" y="79" text-anchor="end" fill="#a9a49a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" letter-spacing="3">1999—2026 · 04 VOLUMES</text>

  <text x="600" y="218" text-anchor="middle" fill="#f2efe9" font-family="Songti SC, STSong, Georgia, serif" font-size="68" font-weight="600" letter-spacing="10">LYRA · 天琴座</text>
  <text x="600" y="274" text-anchor="middle" fill="#d9c6a3" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="23" letter-spacing="5">免费网页互动视觉小说作品集</text>
  <text x="600" y="314" text-anchor="middle" fill="#7f796f" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" letter-spacing="2">lyra.yaology.com · FREE IN-BROWSER · LOCAL-FIRST</text>

  <rect x="${startX - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(226,168,87,0.35)" stroke-width="1"/>
  <rect x="${startX + (thumbW + gap) - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(217,155,82,0.30)" stroke-width="1"/>
  <rect x="${startX + (thumbW + gap) * 2 - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(124,163,200,0.48)" stroke-width="1"/>
  <rect x="${startX + (thumbW + gap) * 3 - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(198,40,40,0.40)" stroke-width="1"/>

  <text x="${startX}" y="${thumbY + thumbH + 28}" fill="#8e887d" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">1999</text>
  <text x="${startX + (thumbW + gap)}" y="${thumbY + thumbH + 28}" fill="#8e887d" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">2008</text>
  <text x="${startX + (thumbW + gap) * 2}" y="${thumbY + thumbH + 28}" fill="#90b8df" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">2009</text>
  <text x="${startX + (thumbW + gap) * 3}" y="${thumbY + thumbH + 28}" fill="#b86b66" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">2011</text>
</svg>`);

  const outPath = path.join(PUBLIC_DIR, "og-cover.jpg");
  await sharp(overlaySvg)
    .composite([
      { input: t1, left: startX, top: thumbY },
      { input: t2, left: startX + (thumbW + gap), top: thumbY },
      { input: t3, left: startX + (thumbW + gap) * 2, top: thumbY },
      { input: t4, left: startX + (thumbW + gap) * 3, top: thumbY },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(outPath);

  console.log(`[og-cover] ${(fs.statSync(outPath).size / 1024).toFixed(1)}KB`);
}

async function generateIconsAndManifest() {
  if (process.env.SPRITES_ONLY === "1") return;
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#0d0e11"/>
  <rect x="2.5" y="2.5" width="59" height="59" rx="11.5" fill="none" stroke="#f6f1d3" stroke-opacity="0.14" stroke-width="1"/>
  <path fill="#f4efe2" d="M14 15.5 H30 V18 C27.2 18.2 26 19.3 26 22 V44.1 H38.8 C42.4 44.1 44.7 42.1 45.8 38.2 H48.2 L46.6 48.5 H14 V46 C16.8 45.8 18 44.7 18 42 V22 C18 19.3 16.8 18.2 14 18 Z"/>
  <path fill="#e2a857" d="M43.5 12.5 C44.1 18.5 46.1 20.5 52 21.2 C46.1 21.9 44.1 23.9 43.5 29.9 C42.9 23.9 40.9 21.9 35 21.2 C40.9 20.5 42.9 18.5 43.5 12.5 Z"/>
</svg>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon.svg"), faviconSvg, "utf8");

  const svgBuf = Buffer.from(faviconSvg);
  await sharp(svgBuf).resize(32, 32).png().toFile(path.join(PUBLIC_DIR, "favicon-32x32.png"));
  await sharp(svgBuf).resize(180, 180).png().toFile(path.join(PUBLIC_DIR, "apple-touch-icon.png"));
  await sharp(svgBuf).resize(192, 192).png().toFile(path.join(PUBLIC_DIR, "icon-192.png"));
  await sharp(svgBuf).resize(512, 512).png().toFile(path.join(PUBLIC_DIR, "icon-512.png"));

  const manifest = {
    name: "Lyra · 天琴座",
    short_name: "Lyra 天琴座",
    description: "独立互动视觉小说作品集，免费免安装浏览器即读。",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0d0e11",
    theme_color: "#0d0e11",
    lang: "zh-CN",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, "manifest.webmanifest"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );
  console.log("[icons] favicon.svg, favicon-32x32.png, apple-touch-icon.png, icon-192.png, icon-512.png, manifest.webmanifest ready");
}

if (process.env.ICONS_ONLY !== "1") {
  await generateCoversAndOgs();
  await generateShowcaseAssets();
  await generateCollectionOg();
}
await generateIconsAndManifest();
