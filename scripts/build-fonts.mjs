import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = path.resolve(import.meta.dirname, "..");
const LYRA_DIR = path.resolve(ROOT, "..");
const require = createRequire(import.meta.url);
const subsetFont = require(path.join(LYRA_DIR, "redline-2011", "node_modules", "subset-font"));

const SRC_FONTS_DIR = path.join(LYRA_DIR, "redline-2011", "assets-raw", "fonts");
const OUT_DIR = path.join(ROOT, "public", "fonts");
const MAX_FONT_BYTES = 160 * 1024;

fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE_ASCII_PUNCT = (() => {
  let out = " ";
  for (let c = 0x20; c <= 0x7e; c++) out += String.fromCharCode(c);
  out += "—–·，。！？；：、“”‘’（）《》【】、…～￥℃×÷±→←↑↓↗★☆※";
  return out;
})();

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

const MINIMAL_DISPLAY_ASCII = " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?·—–-/()[]“”‘’《》「」…";

function collectSerifChars(files, mode) {
  const chars = new Set([...MINIMAL_DISPLAY_ASCII]);
  const textBlocks = [];

  for (const f of files) {
    const content = fs.readFileSync(f, "utf8");
    if (mode === "regular") {
      for (const m of content.matchAll(/(?:epigraph|shortTitle|tagline)\s*:\s*"([^"]+)"/g)) {
        textBlocks.push(m[1]);
      }
      textBlocks.push("中文互联网年代切片与互动视觉小说档案馆天琴座");
    } else {
      for (const m of content.matchAll(/(?:title|shortTitle|tagline)\s*:\s*"([^"]+)"/g)) {
        textBlocks.push(m[1]);
      }
      for (const m of content.matchAll(/<(?:h1|h2)[^>]*>([\s\S]*?)<\/(?:h1|h2)>/g)) {
        textBlocks.push(m[1].replace(/<[^>]+>/g, " "));
      }
      textBlocks.push("LYRA ARCHIVE 中文互联网年代切片与互动视觉小说档案馆编纂说明开放索引此卷尚未归档天琴座四卷编年对照表关于作品档案规格无剧透内容梗概分幕索引原型出处与虚实边界制作与体验特色常见问题相关参考与署名一二三四五当前公开目录边界");
    }
  }

  for (const ch of textBlocks.join(" ")) {
    const code = ch.codePointAt(0) ?? 0;
    if (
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
    ) {
      chars.add(ch);
    }
  }
  return Array.from(chars).join("");
}

const sourceFiles = walk(path.join(ROOT, "src"), [".ts", ".astro"]);

const regChars = collectSerifChars(sourceFiles, "regular");
const boldChars = collectSerifChars(sourceFiles, "bold");

const jobs = [
  {
    src: path.join(SRC_FONTS_DIR, "NotoSerifCJKsc-Regular.otf"),
    out: path.join(OUT_DIR, "lyra-serif-regular.woff2"),
    text: regChars,
    label: "regular",
  },
  {
    src: path.join(SRC_FONTS_DIR, "NotoSerifCJKsc-Bold.otf"),
    out: path.join(OUT_DIR, "lyra-serif-bold.woff2"),
    text: boldChars,
    label: "bold",
  },
];

for (const job of jobs) {
  if (!fs.existsSync(job.src)) {
    if (fs.existsSync(job.out)) {
      console.log(`[fonts] raw source missing, keeping existing ${path.basename(job.out)}`);
      continue;
    }
    throw new Error(`Missing raw font source: ${job.src}`);
  }
  const inputBuf = fs.readFileSync(job.src);
  const outBuf = await subsetFont(inputBuf, job.text, { targetFormat: "woff2" });
  fs.writeFileSync(job.out, outBuf);
  const sizeKb = (outBuf.byteLength / 1024).toFixed(1);
  console.log(`[fonts] ${job.label}: ${job.text.length} glyphs -> ${sizeKb}KB (${path.basename(job.out)})`);
  if (outBuf.byteLength > MAX_FONT_BYTES) {
    throw new Error(`Font subset exceeds 160 KB cap: ${path.basename(job.out)} is ${sizeKb}KB`);
  }
}
