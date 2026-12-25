/**
 * Pure READ-ONLY localStorage bookmark reader for same-origin Lyra works.
 * NEVER calls setItem, removeItem, or clear on any work storage key.
 */

export interface BookmarkSummary {
  slug: "fireworks-1999" | "still-2008" | "morse-2009" | "redline-2011";
  text: string;
}

const MORSE_ACT_LABELS: Record<string, string> = {
  prologue: "序幕",
  act1: "第一幕",
  act2: "第二幕",
  act3: "第三幕",
  act4: "第四幕",
  finale: "终幕",
};

const CHAPTER_LABELS: Record<string, string> = {
  ch01: "第一幕",
  ch02: "第二幕",
  ch03: "第三幕",
  ch04: "第四幕",
  ch05: "第五幕",
  ch06: "终幕",
};

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function readFireworks1999(): BookmarkSummary | null {
  const cgs = readJson<unknown>("fireworks1999_cgs_v1");
  const endings = readJson<unknown>("fireworks1999_endings_v1");
  const unlocked = readJson<unknown>("fireworks1999_unlocked_chapters_v1");
  const saves = readJson<Record<string, { chapterId?: string; savedAt?: string }>>(
    "fireworks1999_saves_v1"
  );

  const cgCount = Array.isArray(cgs) ? new Set(cgs.filter((x) => typeof x === "string")).size : 0;
  const hasTrueEnd = Array.isArray(endings) && endings.includes("true_end_fireworks");

  if (hasTrueEnd) {
    return {
      slug: "fireworks-1999",
      text: cgCount > 0 ? `已终幕 · ${cgCount}/33 帧` : "已终幕",
    };
  }

  let latestChapter: string | null = null;
  if (saves && typeof saves === "object") {
    const slots = Object.values(saves).filter((s) => s && typeof s === "object");
    slots.sort((a, b) => String(b.savedAt ?? "").localeCompare(String(a.savedAt ?? "")));
    if (slots[0]?.chapterId) {
      latestChapter = slots[0].chapterId;
    }
  }

  if (!latestChapter && Array.isArray(unlocked) && unlocked.length > 1) {
    const valid = unlocked.filter((x): x is string => typeof x === "string" && x in CHAPTER_LABELS);
    if (valid.length > 0) {
      valid.sort();
      latestChapter = valid[valid.length - 1];
    }
  }

  if (latestChapter && CHAPTER_LABELS[latestChapter]) {
    const suffix = cgCount > 0 ? ` · ${cgCount}/33 帧` : "";
    return {
      slug: "fireworks-1999",
      text: `读至${CHAPTER_LABELS[latestChapter]}${suffix}`,
    };
  }

  if (cgCount > 0) {
    return { slug: "fireworks-1999", text: `已收集 ${cgCount}/33 帧` };
  }

  return null;
}

function readStill2008(): BookmarkSummary | null {
  const progress = readJson<{
    unlockedCgs?: unknown;
    collectedProps?: unknown;
    completedChapters?: unknown;
    endingReached?: boolean;
  }>("still_2008_progress_v1");
  const autoSave = readJson<{ chapterId?: string }>("still_2008_auto_v1");
  const slots = readJson<Record<string, { chapterId?: string; savedAt?: string }>>(
    "still_2008_slots_v1"
  );

  const cgCount = Array.isArray(progress?.unlockedCgs)
    ? new Set(progress.unlockedCgs.filter((x) => typeof x === "string")).size
    : 0;
  const endingReached = Boolean(progress?.endingReached);

  if (endingReached) {
    return {
      slug: "still-2008",
      text: cgCount > 0 ? `已终幕 · ${cgCount}/22 帧` : "已终幕",
    };
  }

  let chapterId = autoSave?.chapterId ?? null;
  if (!chapterId && slots && typeof slots === "object") {
    const list = Object.values(slots).filter((s) => s && typeof s === "object");
    list.sort((a, b) => String(b.savedAt ?? "").localeCompare(String(a.savedAt ?? "")));
    chapterId = list[0]?.chapterId ?? null;
  }

  if (chapterId && CHAPTER_LABELS[chapterId]) {
    const suffix = cgCount > 0 ? ` · ${cgCount}/22 帧` : "";
    return {
      slug: "still-2008",
      text: `读至${CHAPTER_LABELS[chapterId]}${suffix}`,
    };
  }

  if (cgCount > 0) {
    return { slug: "still-2008", text: `已收集 ${cgCount}/22 帧` };
  }

  return null;
}

function readRedline2011(): BookmarkSummary | null {
  const progress = readJson<{
    unlockedCgs?: unknown;
    visitedChapters?: unknown;
    completedChapters?: unknown;
    endingReached?: boolean;
  }>("redline_2011_progress_v1");
  const autoSave = readJson<{ chapterId?: string }>("redline_2011_auto_v1");
  const slots = readJson<Record<string, { chapterId?: string; savedAt?: string }>>(
    "redline_2011_slots_v1"
  );

  const cgCount = Array.isArray(progress?.unlockedCgs)
    ? new Set(progress.unlockedCgs.filter((x) => typeof x === "string")).size
    : 0;
  const endingReached = Boolean(progress?.endingReached);

  if (endingReached) {
    return {
      slug: "redline-2011",
      text: cgCount > 0 ? `已终幕 · ${cgCount}/8 帧` : "已终幕",
    };
  }

  let chapterId = autoSave?.chapterId ?? null;
  if (!chapterId && slots && typeof slots === "object") {
    const list = Object.values(slots).filter((s) => s && typeof s === "object");
    list.sort((a, b) => String(b.savedAt ?? "").localeCompare(String(a.savedAt ?? "")));
    chapterId = list[0]?.chapterId ?? null;
  }

  if (!chapterId && Array.isArray(progress?.completedChapters) && progress.completedChapters.length > 0) {
    const done = progress.completedChapters.filter(
      (x): x is string => typeof x === "string" && x in CHAPTER_LABELS
    );
    if (done.length > 0) {
      done.sort();
      chapterId = done[done.length - 1];
    }
  }

  if (chapterId && CHAPTER_LABELS[chapterId]) {
    const suffix = cgCount > 0 ? ` · ${cgCount}/8 帧` : "";
    return {
      slug: "redline-2011",
      text: `读至${CHAPTER_LABELS[chapterId]}${suffix}`,
    };
  }

  if (cgCount > 0) {
    return { slug: "redline-2011", text: `已收集 ${cgCount}/8 帧` };
  }

  return null;
}

function readMorse2009(): BookmarkSummary | null {
  const rawSave = readJson<{
    currentAct?: string;
    unlockedCgs?: unknown;
    unlockedEndings?: unknown;
    afterStoryUnlocked?: boolean;
  }>("morse_2009_save_v2") ??
    readJson<{
      currentAct?: string;
      unlockedCgs?: unknown;
      unlockedEndings?: unknown;
      afterStoryUnlocked?: boolean;
    }>("morse_2009_save_v1");

  if (!rawSave || typeof rawSave !== "object") return null;

  const cgCount = Array.isArray(rawSave.unlockedCgs)
    ? new Set(rawSave.unlockedCgs.filter((x) => typeof x === "string")).size
    : 0;
  const reachedTrueEnd =
    Boolean(rawSave.afterStoryUnlocked) ||
    (Array.isArray(rawSave.unlockedEndings) && rawSave.unlockedEndings.includes("true_2002"));

  if (reachedTrueEnd) {
    return {
      slug: "morse-2009",
      text: cgCount > 0 ? `已终幕 · ${cgCount}/6 帧` : "已终幕",
    };
  }

  const actLabel = rawSave.currentAct ? MORSE_ACT_LABELS[rawSave.currentAct] : undefined;
  if (actLabel) {
    const suffix = cgCount > 0 ? ` · ${cgCount}/6 帧` : "";
    return {
      slug: "morse-2009",
      text: `读至${actLabel}${suffix}`,
    };
  }

  if (cgCount > 0) {
    return { slug: "morse-2009", text: `已收集 ${cgCount}/6 帧` };
  }

  return null;
}

export function hydrateReadOnlyBookmarks(): void {
  const summaries: Array<BookmarkSummary | null> = [
    readFireworks1999(),
    readStill2008(),
    readMorse2009(),
    readRedline2011(),
  ];

  for (const item of summaries) {
    if (!item) continue;
    const inlineTargets = document.querySelectorAll<HTMLElement>(
      `[data-bookmark-slug="${item.slug}"]`
    );
    inlineTargets.forEach((el) => {
      el.textContent = `书签 · ${item.text}`;
      el.classList.add("is-visible");
    });

    const bannerTargets = document.querySelectorAll<HTMLElement>(
      `[data-bookmark-banner="${item.slug}"]`
    );
    bannerTargets.forEach((el) => {
      const label = el.querySelector<HTMLElement>("[data-bookmark-text]");
      if (label) {
        label.textContent = `本地书签（只读）：${item.text}`;
      }
      el.classList.add("is-visible");
    });

    const dotTargets = document.querySelectorAll<HTMLElement>(
      `[data-bookmark-dot="${item.slug}"]`
    );
    dotTargets.forEach((el) => {
      el.classList.add("has-progress");
      el.setAttribute("title", item.text);
    });
  }
}
