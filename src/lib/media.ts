import type { WorkSlug } from "../data/catalog";

export interface CoverSources {
  avifSrcset: string;
  webpSrcset: string;
  fallback: string;
}

export function getCoverSources(slug: WorkSlug): CoverSources {
  const base = `/images/covers/${slug}`;
  return {
    avifSrcset: `${base}-640w.avif 640w, ${base}-960w.avif 960w, ${base}-1600w.avif 1600w`,
    webpSrcset: `${base}-640w.webp 640w, ${base}-960w.webp 960w, ${base}-1600w.webp 1600w`,
    fallback: `${base}.webp`,
  };
}
