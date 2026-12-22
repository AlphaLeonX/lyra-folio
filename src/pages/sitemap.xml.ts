import type { APIRoute } from "astro";
import { SITE_META, WORKS } from "../data/catalog";

interface UrlEntry {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = () => {
  const entries: UrlEntry[] = [
    {
      loc: `${SITE_META.url}/`,
      lastmod: SITE_META.lastUpdated,
      changefreq: "weekly",
      priority: "1.0",
    },
    {
      loc: `${SITE_META.url}/about/`,
      lastmod: SITE_META.lastUpdated,
      changefreq: "monthly",
      priority: "0.7",
    },
    ...WORKS.map((w) => ({
      loc: w.dossierUrl,
      lastmod: w.dateModified,
      changefreq: "monthly",
      priority: "0.9",
    })),
    ...WORKS.filter((w) => w.playUrl).map((w) => ({
      loc: w.playUrl as string,
      lastmod: w.dateModified,
      changefreq: "monthly",
      priority: "0.9",
    })),
  ];

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...entries.map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
    ),
    `</urlset>`,
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
