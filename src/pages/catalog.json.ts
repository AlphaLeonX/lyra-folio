import type { APIRoute } from "astro";
import { HOME_FAQS, SITE_META, WORKS } from "../data/catalog";

export const GET: APIRoute = () => {
  const payload = {
    schemaVersion: "1.0",
    site: SITE_META,
    works: WORKS.map((w) => ({
      vol: w.vol,
      year: w.year,
      slug: w.slug,
      status: w.status,
      badgeLabel: w.badgeLabel ?? null,
      title: w.title,
      englishTitle: w.englishTitle,
      era: w.era,
      temporalCoverage: w.temporalCoverage,
      genreTag: w.genreTag,
      epigraph: w.epigraph,
      sourceBasis: w.sourceBasis,
      answerFirstSummary: w.answerFirstSummary,
      playUrl: w.playUrl,
      dossierUrl: w.dossierUrl,
      markdownUrl: w.markdownUrl,
      coverImage: `${SITE_META.url}${w.coverImage}`,
      ogImage: w.ogImage,
      metrics: w.metrics,
      chapters: w.chapters,
      datePublished: w.datePublished ?? null,
      dateModified: w.dateModified,
    })),
    faqs: HOME_FAQS,
    endpoints: {
      llmsTxt: `${SITE_META.url}/llms.txt`,
      llmsFullTxt: `${SITE_META.url}/llms-full.txt`,
      homeMarkdown: `${SITE_META.url}/index.md`,
      aboutMarkdown: `${SITE_META.url}/about.md`,
      sitemap: `${SITE_META.url}/sitemap.xml`,
    },
  };

  return new Response(JSON.stringify(payload, null, 2) + "\n", {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
