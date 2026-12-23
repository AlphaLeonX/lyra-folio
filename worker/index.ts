export interface Env {
  ASSETS: Fetcher;
}

const CONTENT_SIGNAL = "ai-train=yes, search=yes, ai-input=yes";
const EXISTING_WORK_PREFIXES = ["/fireworks-1999", "/7-still", "/redline-2011", "/morse-2009"];

const MARKDOWN_MAP: Record<string, string> = {
  "/": "/index.md",
  "/about/": "/about.md",
  "/works/fireworks-1999/": "/works/fireworks-1999.md",
  "/works/still-2008/": "/works/still-2008.md",
  "/works/morse-2009/": "/works/morse-2009.md",
  "/works/redline-2011/": "/works/redline-2011.md",
};

const CANONICAL_SLASH_PATHS = new Set<string>([
  "/about",
  "/works/fireworks-1999",
  "/works/still-2008",
  "/works/morse-2009",
  "/works/redline-2011",
]);

function parseMediaQValue(acceptHeader: string, targetType: string): number {
  let best = 0;
  for (const rawPart of acceptHeader.split(",")) {
    const parts = rawPart.trim().split(";").map((s) => s.trim());
    const mediaType = parts[0]?.toLowerCase() ?? "";
    if (!mediaType) continue;

    const matches =
      mediaType === targetType ||
      (targetType === "text/markdown" && mediaType === "text/x-markdown");
    if (!matches) continue;

    let q = 1;
    for (let i = 1; i < parts.length; i++) {
      const m = parts[i].match(/^q\s*=\s*([0-9.]+)$/i);
      if (m) {
        const parsed = Number.parseFloat(m[1]);
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    if (q > best) best = q;
  }
  return best;
}

export function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const mdQ = parseMediaQValue(acceptHeader, "text/markdown");
  if (mdQ <= 0) return false;
  const htmlQ = parseMediaQValue(acceptHeader, "text/html");
  // Strictly prefer markdown when requested with q >= htmlQ (explicit opt-in)
  return mdQ >= htmlQ;
}

export function estimateMarkdownTokens(markdown: string): number {
  // Conservative estimate for mixed CJK + ASCII markdown (~1 token per 2 chars for mixed text)
  const trimmed = markdown.trim();
  if (!trimmed) return 0;
  let cjkCount = 0;
  for (const ch of trimmed) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x4e00 && code <= 0x9fff) cjkCount++;
  }
  const nonCjk = trimmed.length - cjkCount;
  return Math.max(1, Math.ceil(cjkCount * 0.85 + nonCjk / 4));
}

function appendSecurityHeaders(headers: Headers): void {
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Content-Signal", CONTENT_SIGNAL);
}

function mergeVaryAccept(headers: Headers): void {
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Accept");
    return;
  }
  const tokens = existing.split(",").map((s) => s.trim().toLowerCase());
  if (!tokens.includes("accept")) {
    headers.set("Vary", `${existing}, Accept`);
  }
}

export async function handleRequest(
  request: Request,
  assetsFetcher: (req: Request) => Promise<Response>
): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;

  // 1. Leave sibling standalone work routes untouched
  if (EXISTING_WORK_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return fetch(request);
  }

  // 2. Canonical trailing-slash redirect for known HTML routes
  if (CANONICAL_SLASH_PATHS.has(pathname)) {
    const target = new URL(`${pathname}/${url.search}`, url.origin);
    return Response.redirect(target.toString(), 301);
  }

  // 3. Direct Markdown / llms.txt endpoints
  if (
    pathname.endsWith(".md") ||
    pathname === "/llms.txt" ||
    pathname === "/llms-full.txt"
  ) {
    const assetRes = await assetsFetcher(new Request(url.toString(), { method: "GET" }));
    if (!assetRes.ok) return assetRes;
    const text = await assetRes.text();
    const headers = new Headers(assetRes.headers);
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=86400");
    headers.set("x-markdown-tokens", String(estimateMarkdownTokens(text)));
    appendSecurityHeaders(headers);
    return new Response(request.method === "HEAD" ? null : text, {
      status: assetRes.status,
      headers,
    });
  }

  // 4. RFC 9110 content negotiation: Accept: text/markdown on HTML chronicle routes
  const markdownTarget = MARKDOWN_MAP[pathname];
  if (markdownTarget && prefersMarkdown(request.headers.get("Accept"))) {
    const mdUrl = new URL(markdownTarget, url.origin);
    const mdRes = await assetsFetcher(new Request(mdUrl.toString(), { method: "GET" }));
    if (mdRes.ok) {
      const text = await mdRes.text();
      const headers = new Headers(mdRes.headers);
      headers.set("Content-Type", "text/markdown; charset=utf-8");
      headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=86400");
      headers.set("x-markdown-tokens", String(estimateMarkdownTokens(text)));
      mergeVaryAccept(headers);
      appendSecurityHeaders(headers);
      return new Response(request.method === "HEAD" ? null : text, {
        status: 200,
        headers,
      });
    }
  }

  // 5. Default static asset serving (HTML & metadata files)
  const assetRes = await assetsFetcher(request);
  const headers = new Headers(assetRes.headers);
  const contentType = headers.get("Content-Type") ?? "";
  if (contentType.includes("text/html")) {
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    mergeVaryAccept(headers);
    appendSecurityHeaders(headers);
  } else if (pathname === "/catalog.json") {
    headers.set("Content-Type", "application/json; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=86400");
    appendSecurityHeaders(headers);
  } else if (pathname === "/sitemap.xml") {
    headers.set("Content-Type", "application/xml; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=86400");
    appendSecurityHeaders(headers);
  } else if (pathname === "/robots.txt") {
    headers.set("Content-Type", "text/plain; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=3600");
    appendSecurityHeaders(headers);
  }

  return new Response(assetRes.body, {
    status: assetRes.status,
    statusText: assetRes.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, (req) => env.ASSETS.fetch(req));
  },
};
