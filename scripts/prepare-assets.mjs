import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const LYRA_DIR = path.resolve(ROOT, "..");
const require = createRequire(import.meta.url);
const sharp = require(path.join(LYRA_DIR, "redline-2011", "node_modules", "sharp"));
const PUBLIC_DIR = path.join(ROOT, "public");
const COVERS_DIR = path.join(PUBLIC_DIR, "images", "covers");
const OG_DIR = path.join(PUBLIC_DIR, "images", "og");

fs.mkdirSync(COVERS_DIR, { recursive: true });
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
    coverSrc: path.join(LYRA_DIR, "morse-2009/public/assets/cg/cg01_dawn_desk.jpg"),
    ogSrc: null,
  },
  {
    slug: "redline-2011",
    coverSrc: path.join(LYRA_DIR, "redline-2011/public/assets/bg/cover.webp"),
    ogSrc: path.join(LYRA_DIR, "redline-2011/public/og-cover.jpg"),
  },
];

const RESPONSIVE_WIDTHS = [
  { width: 640, height: 360, label: "640w" },
  { width: 960, height: 540, label: "960w" },
  { width: 1600, height: 900, label: "1600w" },
];

async function generateCoversAndOgs() {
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
        .webp({ quality: tier.width <= 640 ? 78 : 82, effort: 5 })
        .toFile(webpOut);
      sizeLog.push(`${tier.label}.webp=${(fs.statSync(webpOut).size / 1024).toFixed(0)}KB`);

      if (avifSupported) {
        const avifOut = path.join(COVERS_DIR, `${item.slug}-${tier.label}.avif`);
        try {
          await sharp(item.coverSrc)
            .resize(tier.width, tier.height, { fit: "cover", position: "attention" })
            .avif({ quality: tier.width <= 640 ? 52 : 56, effort: 4 })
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

async function generateCollectionOg() {
  // Subtle, gallery-grade 1200x630 editorial card featuring the 3 published volumes
  const thumbW = 320;
  const thumbH = 180;
  const gap = 24;
  const totalW = thumbW * 3 + gap * 2;
  const startX = Math.round((1200 - totalW) / 2);
  const thumbY = 368;

  const t1 = await sharp(path.join(COVERS_DIR, "fireworks-1999.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();
  const t2 = await sharp(path.join(COVERS_DIR, "still-2008.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();
  const t3 = await sharp(path.join(COVERS_DIR, "redline-2011.webp"))
    .resize(thumbW, thumbH, { fit: "cover" })
    .toBuffer();

  const overlaySvg = Buffer.from(`
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="50%" cy="22%" r="60%">
      <stop offset="0%" stop-color="#e2a857" stop-opacity="0.11"/>
      <stop offset="55%" stop-color="#c62828" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#0c0d0e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0c0d0e"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="34" y="34" width="1132" height="562" fill="none" stroke="rgba(242,239,233,0.14)" stroke-width="1"/>
  <line x1="96" y1="98" x2="1104" y2="98" stroke="rgba(242,239,233,0.10)" stroke-width="1"/>

  <text x="96" y="79" fill="#a9a49a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" letter-spacing="4">YAOLOGY UNIVERSE · ORBIT IV</text>
  <text x="1104" y="79" text-anchor="end" fill="#a9a49a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" letter-spacing="3">1999—2026 · 03 VOLUMES</text>

  <text x="600" y="218" text-anchor="middle" fill="#f2efe9" font-family="Songti SC, STSong, Georgia, serif" font-size="68" font-weight="600" letter-spacing="10">LYRA · 天琴座</text>
  <text x="600" y="274" text-anchor="middle" fill="#d9c6a3" font-family="PingFang SC, Hiragino Sans GB, sans-serif" font-size="23" letter-spacing="5">中文互联网年代切片与互动视觉小说档案馆</text>
  <text x="600" y="314" text-anchor="middle" fill="#7f796f" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" letter-spacing="2">lyra.yaology.com · FREE IN-BROWSER · LOCAL-FIRST ARCHIVE</text>

  <!-- Double-bezel frames for the three published works -->
  <rect x="${startX - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(226,168,87,0.35)" stroke-width="1"/>
  <rect x="${startX + thumbW + gap - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(217,155,82,0.30)" stroke-width="1"/>
  <rect x="${startX + (thumbW + gap) * 2 - 5}" y="${thumbY - 5}" width="${thumbW + 10}" height="${thumbH + 10}" rx="4" fill="none" stroke="rgba(198,40,40,0.45)" stroke-width="1"/>

  <text x="${startX}" y="${thumbY + thumbH + 28}" fill="#8e887d" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">VOL.01 · 1999</text>
  <text x="${startX + thumbW + gap}" y="${thumbY + thumbH + 28}" fill="#8e887d" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">VOL.02 · 2008</text>
  <text x="${startX + (thumbW + gap) * 2}" y="${thumbY + thumbH + 28}" fill="#b86b66" font-family="ui-monospace, Menlo, monospace" font-size="12" letter-spacing="2">VOL.04 · 2011</text>
</svg>`);

  const outPath = path.join(PUBLIC_DIR, "og-cover.jpg");
  await sharp(overlaySvg)
    .composite([
      { input: t1, left: startX, top: thumbY },
      { input: t2, left: startX + thumbW + gap, top: thumbY },
      { input: t3, left: startX + (thumbW + gap) * 2, top: thumbY },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(outPath);

  console.log(`[og-cover] ${(fs.statSync(outPath).size / 1024).toFixed(1)}KB`);
}

async function generateIconsAndManifest() {
  // Minimal geometric Lyra constellation emblem (no emoji, ultra-light 1.5px strokes)
  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#0c0d0e"/>
  <rect x="3" y="3" width="58" height="58" rx="11.5" fill="none" stroke="rgba(242,239,233,0.16)" stroke-width="1"/>
  <path d="M22 17 L30 23 L27 42 L39 46 L42 27 L30 23" fill="none" stroke="#e2a857" stroke-opacity="0.72" stroke-width="1.5" stroke-linejoin="round"/>
  <circle cx="22" cy="17" r="3.4" fill="#f2efe9"/>
  <circle cx="30" cy="23" r="1.9" fill="#f2efe9"/>
  <circle cx="42" cy="27" r="1.9" fill="#d9c6a3"/>
  <circle cx="27" cy="42" r="2.1" fill="#f2efe9"/>
  <circle cx="39" cy="46" r="2.2" fill="#d9c6a3"/>
</svg>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon.svg"), faviconSvg, "utf8");

  const svgBuf = Buffer.from(faviconSvg);
  await sharp(svgBuf).resize(32, 32).png().toFile(path.join(PUBLIC_DIR, "favicon-32x32.png"));
  await sharp(svgBuf).resize(180, 180).png().toFile(path.join(PUBLIC_DIR, "apple-touch-icon.png"));
  await sharp(svgBuf).resize(192, 192).png().toFile(path.join(PUBLIC_DIR, "icon-192.png"));
  await sharp(svgBuf).resize(512, 512).png().toFile(path.join(PUBLIC_DIR, "icon-512.png"));

  const manifest = {
    name: "Lyra · 天琴座互动视觉小说档案馆",
    short_name: "Lyra 天琴座",
    description: "中文互联网年代切片与免费免安装网页互动视觉小说作品集。",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0c0d0e",
    theme_color: "#0c0d0e",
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

await generateCoversAndOgs();
await generateCollectionOg();
await generateIconsAndManifest();
