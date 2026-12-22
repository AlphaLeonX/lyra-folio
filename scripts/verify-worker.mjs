import fs from "node:fs";
import path from "node:path";
import { handleRequest, prefersMarkdown, estimateMarkdownTokens } from "../worker/index.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
};

async function mockAssetsFetcher(req) {
  const url = new URL(req.url);
  let targetPath = path.join(DIST_DIR, url.pathname === "/" ? "index.html" : url.pathname);
  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(targetPath, "index.html");
  }
  if (!fs.existsSync(targetPath)) {
    return new Response("Not Found", { status: 404 });
  }
  const ext = path.extname(targetPath);
  return new Response(fs.readFileSync(targetPath), {
    status: 200,
    headers: { "Content-Type": MIME[ext] ?? "application/octet-stream" },
  });
}

const errors = [];
let passed = 0;
function assert(cond, label, detail = "") {
  if (cond) passed++;
  else errors.push(`[FAIL] ${label}${detail ? ` — ${detail}` : ""}`);
}

// Unit checks for Accept negotiation
assert(prefersMarkdown("text/markdown") === true, "prefersMarkdown(text/markdown)");
assert(prefersMarkdown("text/markdown;q=0.9, text/html;q=0.5") === true, "prefersMarkdown(md > html)");
assert(prefersMarkdown("text/markdown;q=0.4, text/html;q=0.9") === false, "prefersMarkdown(html > md)");
assert(prefersMarkdown("text/html,application/xhtml+xml,*/*;q=0.8") === false, "prefersMarkdown(browser default)");
assert(estimateMarkdownTokens("# Lyra\n你好世界") > 0, "estimateMarkdownTokens positive");

// 1. Accept: text/markdown on /
{
  const res = await handleRequest(
    new Request("https://lyra.yaology.com/", { headers: { Accept: "text/markdown" } }),
    mockAssetsFetcher
  );
  const body = await res.text();
  assert(res.status === 200, "GET / (markdown) status 200");
  assert(res.headers.get("Content-Type") === "text/markdown; charset=utf-8", "GET / (markdown) content-type");
  assert((res.headers.get("Vary") ?? "").toLowerCase().includes("accept"), "GET / (markdown) Vary: Accept");
  assert((res.headers.get("Content-Signal") ?? "").includes("ai-input=yes"), "GET / (markdown) Content-Signal");
  assert(Number(res.headers.get("x-markdown-tokens")) > 100, "GET / (markdown) x-markdown-tokens > 100");
  assert(body.startsWith("# Lyra"), "GET / (markdown) body starts with H1");
}

// 2. Accept: text/markdown on /works/redline-2011/
{
  const res = await handleRequest(
    new Request("https://lyra.yaology.com/works/redline-2011/", { headers: { Accept: "text/markdown" } }),
    mockAssetsFetcher
  );
  const body = await res.text();
  assert(res.status === 200, "GET /works/redline-2011/ (markdown) status 200");
  assert(body.includes("二零一一·红字与春寒"), "GET /works/redline-2011/ (markdown) contains title");
  assert(res.headers.get("Content-Type") === "text/markdown; charset=utf-8", "GET /works/redline-2011/ (markdown) content-type");
}

// 3. Browser HTML request on /
{
  const res = await handleRequest(
    new Request("https://lyra.yaology.com/", { headers: { Accept: "text/html,application/xhtml+xml" } }),
    mockAssetsFetcher
  );
  const body = await res.text();
  assert(res.status === 200, "GET / (html) status 200");
  assert((res.headers.get("Content-Type") ?? "").includes("text/html"), "GET / (html) content-type");
  assert((res.headers.get("Vary") ?? "").toLowerCase().includes("accept"), "GET / (html) Vary: Accept");
  assert(res.headers.get("Cache-Control") === "public, max-age=0, must-revalidate", "GET / (html) cache-control");
  assert(res.headers.get("X-Content-Type-Options") === "nosniff", "GET / (html) nosniff");
  assert(body.includes("application/ld+json"), "GET / (html) has JSON-LD");
}

// 4. Trailing-slash 301 normalization
for (const p of ["/about", "/works/fireworks-1999", "/works/morse-2009"]) {
  const res = await handleRequest(new Request(`https://lyra.yaology.com${p}`), mockAssetsFetcher);
  assert(res.status === 301, `301 redirect for ${p}`);
  assert(res.headers.get("Location") === `https://lyra.yaology.com${p}/`, `Location ends with / for ${p}`);
}

// 5. Direct /llms.txt and /llms-full.txt
for (const p of ["/llms.txt", "/llms-full.txt", "/about.md"]) {
  const res = await handleRequest(new Request(`https://lyra.yaology.com${p}`), mockAssetsFetcher);
  assert(res.status === 200, `GET ${p} status 200`);
  assert(res.headers.get("Content-Type") === "text/markdown; charset=utf-8", `GET ${p} text/markdown`);
  assert(Number(res.headers.get("x-markdown-tokens")) > 50, `GET ${p} token header`);
}

if (errors.length > 0) {
  console.error(`[verify:worker] FAIL (${errors.length} errors, ${passed} passed):`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log(`[verify:worker] PASS (${passed} checks passed, 0 errors)`);
