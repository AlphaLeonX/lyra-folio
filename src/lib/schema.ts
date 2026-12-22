import { SITE_META, WORKS, HOME_FAQS, type WorkEntry } from "../data/catalog";
import { WORK_SHOWCASES } from "../data/showcase";

const SERIES_ID = `${SITE_META.url}/#series`;
const ORG_ID = `${SITE_META.publisherUrl}/#organization`;
const WEBSITE_ID = `${SITE_META.url}/#website`;

export function buildHomeJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_META.publisher,
        url: SITE_META.publisherUrl,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_META.name,
        alternateName: SITE_META.englishName,
        url: `${SITE_META.url}/`,
        inLanguage: SITE_META.language,
        description: SITE_META.description,
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "CreativeWorkSeries",
        "@id": SERIES_ID,
        name: SITE_META.name,
        alternateName: SITE_META.englishName,
        description: SITE_META.description,
        url: `${SITE_META.url}/`,
        inLanguage: SITE_META.language,
        temporalCoverage: "1999/2026",
        publisher: { "@id": ORG_ID },
        hasPart: WORKS.map((work) => ({
          "@type": work.status === "published" ? ["CreativeWork", "VideoGame"] : "CreativeWork",
          "@id": `${work.dossierUrl}#work`,
          name: work.title,
          alternateName: work.englishTitle,
          url: work.dossierUrl,
          inLanguage: SITE_META.language,
          temporalCoverage: work.temporalCoverage,
          isAccessibleForFree: true,
        })),
      },
      {
        "@type": "CollectionPage",
        "@id": `${SITE_META.url}/#webpage`,
        url: `${SITE_META.url}/`,
        name: `${SITE_META.name} — ${SITE_META.tagline}`,
        description: SITE_META.description,
        inLanguage: SITE_META.language,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": SERIES_ID },
        mainEntity: {
          "@type": "ItemList",
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          numberOfItems: WORKS.length,
          itemListElement: WORKS.map((work, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: work.title,
            url: work.dossierUrl,
          })),
        },
      },
    ],
  };
}

export function buildWorkJsonLd(work: WorkEntry): Record<string, unknown> {
  const showcase = WORK_SHOWCASES[work.slug];
  const screenshots: string[] = [];
  for (const beat of showcase.beats) {
    screenshots.push(`${SITE_META.url}/images/showcase/${work.slug}/${beat.firstId ?? beat.id}-1080w.webp`);
    if (beat.secondId) {
      screenshots.push(`${SITE_META.url}/images/showcase/${work.slug}/${beat.secondId}-1080w.webp`);
    }
  }

  const workEntity: Record<string, unknown> = {
    "@type": work.status === "published" ? ["CreativeWork", "Book", "VideoGame"] : ["CreativeWork", "Book"],
    "@id": `${work.dossierUrl}#work`,
    name: work.title,
    alternateName: work.englishTitle,
    description: work.answerFirstSummary,
    url: work.playUrl ?? work.dossierUrl,
    mainEntityOfPage: work.dossierUrl,
    image: `${SITE_META.url}${work.coverImage}`,
    screenshot: screenshots,
    inLanguage: SITE_META.language,
    genre: [...work.genreSchema],
    temporalCoverage: work.temporalCoverage,
    isAccessibleForFree: true,
    isPartOf: { "@id": SERIES_ID },
    publisher: { "@id": ORG_ID },
    dateModified: work.dateModified,
  };

  if (work.datePublished) {
    workEntity.datePublished = work.datePublished;
  }

  if (work.status === "published") {
    workEntity.gamePlatform = "Web Browser";
    workEntity.playMode = "SinglePlayer";
    workEntity.operatingSystem = "Any (Web Browser, iOS Safari, Android Chrome, WeChat)";
  }

  if (showcase.reel) {
    workEntity.trailer = {
      "@type": "VideoObject",
      name: `${work.title} 实机画面预览`,
      description: showcase.reel.caption,
      thumbnailUrl: `${SITE_META.url}${showcase.reel.posterWebp}`,
      contentUrl: `${SITE_META.url}${showcase.reel.mp4Src}`,
      uploadDate: work.dateModified,
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${work.dossierUrl}#webpage`,
        url: work.dossierUrl,
        name: `${work.title} — ${SITE_META.name}`,
        description: work.answerFirstSummary,
        inLanguage: SITE_META.language,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": `${work.dossierUrl}#work` },
        dateModified: work.dateModified,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${work.dossierUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_META.name,
            item: `${SITE_META.url}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: work.title,
            item: work.dossierUrl,
          },
        ],
      },
      workEntity,
    ],
  };
}

export function buildAboutJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${SITE_META.url}/about/#webpage`,
        url: `${SITE_META.url}/about/`,
        name: `关于 Lyra 与开放索引 — ${SITE_META.name}`,
        description:
          "Lyra（天琴座）互动视觉小说作品集的创作原则、本地优先隐私承诺、作品总览对照、常见问题以及面向 AI 检索与引用的开放协议清单。",
        inLanguage: SITE_META.language,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": SERIES_ID },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_META.name,
            item: `${SITE_META.url}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "关于",
            item: `${SITE_META.url}/about/`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_META.url}/about/#faq`,
        mainEntity: HOME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}
