import type { WorkSlug } from "../data/catalog";
import { MEDIA_VERSIONS } from "../data/media-versions.generated";
import { SPRITE_DIMS } from "../data/showcase-media.generated";

export interface CoverSources {
  avifSrcset: string;
  webpSrcset: string;
  fallback: string;
}

export interface BeatStillSources {
  avifSrcset: string;
  webpSrcset: string;
  fallback: string;
}

export interface SpriteSources {
  avif: string;
  webp: string;
  width: number;
  height: number;
}

export function getCoverSources(slug: WorkSlug): CoverSources {
  const base = `/images/covers/${slug}`;
  return {
    avifSrcset: `${base}-640w.avif 640w, ${base}-960w.avif 960w, ${base}-1600w.avif 1600w`,
    webpSrcset: `${base}-640w.webp 640w, ${base}-960w.webp 960w, ${base}-1600w.webp 1600w`,
    fallback: `${base}.webp`,
  };
}

export function getHeroBackdropSources(
  slug: WorkSlug,
  kind: "cover" | "custom"
): CoverSources {
  if (kind === "custom") {
    const base = `/images/showcase/${slug}/hero-bg`;
    return {
      avifSrcset: `${base}-640w.avif 640w, ${base}-960w.avif 960w, ${base}-1600w.avif 1600w`,
      webpSrcset: `${base}-640w.webp 640w, ${base}-960w.webp 960w, ${base}-1600w.webp 1600w`,
      fallback: `${base}.webp`,
    };
  }
  return getCoverSources(slug);
}

export function getBeatStillSources(slug: WorkSlug, id: string): BeatStillSources {
  const base = `/images/showcase/${slug}/${id}`;
  return {
    avifSrcset: `${base}-640w.avif 640w, ${base}-1080w.avif 1080w`,
    webpSrcset: `${base}-640w.webp 640w, ${base}-1080w.webp 1080w`,
    fallback: `${base}-1080w.webp`,
  };
}

export function getVersionedMediaUrl(mediaPath: string): string {
  const cleanPath = mediaPath.split("?")[0];
  const hash = MEDIA_VERSIONS[cleanPath];
  return hash ? `${cleanPath}?v=${hash}` : mediaPath;
}

export function getSpriteSources(slug: WorkSlug, id: string): SpriteSources {
  const dims = SPRITE_DIMS[`${slug}/${id}`] ?? { width: 380, height: 960 };
  const base = `/images/showcase/${slug}/sprite-${id}`;
  return {
    avif: `${base}.avif`,
    webp: `${base}.webp`,
    width: dims.width,
    height: dims.height,
  };
}
