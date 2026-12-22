import type { APIRoute } from "astro";
import { SITE_META } from "../data/catalog";

const ALLOWED_BOTS = [
  "Googlebot",
  "Bingbot",
  "Baiduspider",
  "Bytespider",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
];

export const GET: APIRoute = () => {
  const lines: string[] = [
    "User-agent: *",
    "Allow: /",
    "",
    ...ALLOWED_BOTS.flatMap((bot) => [`User-agent: ${bot}`, "Allow: /", ""]),
    `Sitemap: ${SITE_META.url}/sitemap.xml`,
    `# AI index: ${SITE_META.url}/llms.txt`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
