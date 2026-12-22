import { HOME_FAQS, SITE_META, WORKS, type WorkEntry } from "../data/catalog";

function formatWorkStatusLabel(work: WorkEntry): string {
  if (work.status === "drafting") return "编纂中（暂未开放游玩）";
  return work.ribbonLabel === "最新上线" ? "已上线 · 最新上线" : "已上线";
}

export function renderCatalogTableMarkdown(): string {
  const lines = [
    "| 作品 | 题材与时代 | 原型出处 | 规模与插画 | 结局机制 | 状态 | 在线入口 |",
    "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
  ];
  for (const w of WORKS) {
    const cgText = w.metrics.cgNote ?? `${w.metrics.cgCount} 张 CG`;
    const playLink = w.playUrl ? `[在线阅读](${w.playUrl})` : "暂未上线";
    lines.push(
      `| [${w.title}](${w.dossierUrl}) | ${w.genreTag}（${w.era}） | ${w.sourceBasis} | ${w.metrics.chaptersCount} 幕 / ${cgText} | ${w.metrics.endingsSummary} | ${formatWorkStatusLabel(w)} | ${playLink} |`
    );
  }
  return lines.join("\n");
}

export function renderHomeMarkdown(): string {
  const faqLines = HOME_FAQS.map(
    (f) => `### ${f.question}\n\n${f.answer}`
  ).join("\n\n");

  return [
    `# ${SITE_META.name}`,
    "",
    `> ${SITE_META.description}`,
    "",
    `- **站点地址**：${SITE_META.url}/`,
    `- **所属体系**：${SITE_META.publisher} · ${SITE_META.orbit}`,
    `- **作品概况**：${SITE_META.publishedCount} 部已上线免费网页互动视觉小说 + 1 部编纂中作品`,
    `- **阅读方式**：免下载、免注册，支持手机、微信与桌面浏览器即开即读；阅读进度仅保存在本地浏览器`,
    `- **更新日期**：${SITE_META.lastUpdated}`,
    "",
    "## 作品总览对照表",
    "",
    renderCatalogTableMarkdown(),
    "",
    "## 作品详情页（无剧透）",
    "",
    ...WORKS.map(
      (w) =>
        `- **${w.title}（${w.era}）** — ${w.cardSubtitle} [详情页](${w.dossierUrl}) | [Markdown 镜像](${w.markdownUrl})${w.playUrl ? ` | [在线阅读](${w.playUrl})` : ""}`
    ),
    "",
    "## 常见问题",
    "",
    faqLines,
    "",
    "## 机器可读索引",
    "",
    `- [llms.txt](${SITE_META.url}/llms.txt)`,
    `- [llms-full.txt](${SITE_META.url}/llms-full.txt)`,
    `- [catalog.json](${SITE_META.url}/catalog.json)`,
    `- [sitemap.xml](${SITE_META.url}/sitemap.xml)`,
    `- [关于 Lyra](${SITE_META.url}/about.md)`,
    "",
  ].join("\n");
}

export function renderWorkMarkdown(work: WorkEntry): string {
  const specRows = [
    ["故事年代", work.era],
    ["英文标题", work.englishTitle],
    ["题材定位", work.genreTag],
    ["当前状态", formatWorkStatusLabel(work)],
    ["原型与出处", work.sourceBasis],
    ["分幕篇幅", `${work.metrics.chaptersCount} 幕`],
    ["视觉插画", work.metrics.cgNote ?? `${work.metrics.cgCount} 张原创 CG${work.metrics.bgCount ? ` / ${work.metrics.bgCount} 张背景` : ""}`],
    ...(work.metrics.propsCount ? [["可收集信物", `${work.metrics.propsCount} 件`]] : []),
    ["配乐与声景", work.metrics.audioSummary],
    ["结局结构", work.metrics.endingsSummary],
    ["预计阅读时长", work.metrics.readingTime],
    ["通关解锁", work.metrics.unlockableSummary],
    ["在线入口", work.playUrl ? `${work.playUrl}` : "编纂打磨中，暂未开放"],
    ["详情页地址", work.dossierUrl],
  ];

  const lines = [
    `# ${work.title}（${work.englishTitle}）`,
    "",
    `> ${work.answerFirstSummary}`,
    "",
    `题记：${work.epigraph}`,
    "",
    "## 作品档案规格",
    "",
    "| 项目 | 说明 |",
    "| :--- | :--- |",
    ...specRows.map(([k, v]) => `| ${k} | ${v} |`),
    "",
    "## 无剧透内容梗概",
    "",
    ...work.synopsisParagraphs.flatMap((p) => [p, ""]),
    "## 分幕索引（无剧透）",
    "",
    ...work.chapters.map((ch) => `- **${ch.number} · ${ch.title}**（${ch.era}）`),
    "",
    "## 原型出处与虚实边界",
    "",
    ...work.provenanceNotes.map((n) => `- ${n}`),
    "",
    "## 制作与体验特色",
    "",
    ...work.craftNotes.map((n) => `- ${n}`),
    "",
    "## 常见问题",
    "",
    ...work.faqs.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
  ];

  if (work.references.length > 0) {
    lines.push("## 相关参考与署名", "");
    for (const ref of work.references) {
      lines.push(`- [${ref.label}](${ref.url}) — ${ref.note}`);
    }
    lines.push("");
  }

  lines.push(
    "---",
    "",
    `所属作品集：[${SITE_META.name}](${SITE_META.url}/) · 更新日期：${work.dateModified}`,
    ""
  );

  return lines.join("\n");
}

export function renderAboutMarkdown(): string {
  const faqLines = HOME_FAQS.map(
    (f) => `### ${f.question}\n\n${f.answer}`
  ).join("\n\n");

  return [
    `# 关于 Lyra 与开放索引 — ${SITE_META.name}`,
    "",
    `> Lyra（天琴座）是 Yaology 宇宙轨道 IV「温存与记忆之轨」下的独立互动视觉小说作品集。`,
    "",
    "## 作品总览对照表",
    "",
    renderCatalogTableMarkdown(),
    "",
    "## 一、创作原则",
    "",
    "- **留住被认真写下的真实记忆**：比起追逐短期流量，Lyra 更在意留住那些曾被普通人认真写下、转发、争论又逐渐沉底的故事。",
    "- **克制改编与虚实分明**：每部作品均明确标出原型出处、化名边界与艺术补白范围，不替真实事件强行编写圆满结局，也不以廉价猎奇消耗真实处境。",
    "- **免费、免安装、零打扰**：所有已上线作品均可在手机、微信与桌面浏览器即开即读，无广告、无内购、无账号墙。",
    "",
    "## 二、本地优先隐私承诺",
    "",
    "- 全部阅读进度、相册收集与解锁状态均仅保存于读者当前设备的浏览器 `localStorage` 中，不上传至任何服务器。",
    "- 页面仅以纯只读方式读取同源既有作品键以显示书签提示，绝不修改、覆盖或清除任何存档。",
    "",
    "## 三、常见问题",
    "",
    faqLines,
    "",
    "## 四、工程与质量护栏",
    "",
    "- Lyra 下属已上线作品由同宇宙的 **Canopus** 互动视觉小说质量体系统一护航，覆盖剧本状态机校验、四方资产清单核对、移动端四视口冒烟测试与低功耗渲染控制。",
    "- 本站全部页面采用纯静态 HTML 直出，核心正文、规格表、分幕索引与常见问题均不依赖客户端 JS 执行，保证在弱网、微信内置浏览器与搜索引擎/AI 抓取环境下均可即时完整阅读。",
    "",
    "## 五、面向 AI 检索与开发者的开放协议",
    "",
    `- **导航索引**：[${SITE_META.url}/llms.txt](${SITE_META.url}/llms.txt)`,
    `- **全量无剧透档案**：[${SITE_META.url}/llms-full.txt](${SITE_META.url}/llms-full.txt)`,
    `- **结构化目录 JSON**：[${SITE_META.url}/catalog.json](${SITE_META.url}/catalog.json)`,
    `- **站点地图**：[${SITE_META.url}/sitemap.xml](${SITE_META.url}/sitemap.xml)`,
    "- **HTTP 内容协商**：请求 `/`、`/about/` 或 `/works/<slug>/` 时携带 `Accept: text/markdown`，边缘节点直接返回对应纯 Markdown 镜像并附带 `Content-Signal` 与 `x-markdown-tokens` 响应头。",
    "",
    "## 六、公开目录边界说明",
    "",
    "- 当前公开作品集收录 3 部已上线作品（`redline-2011`、`fireworks-1999`、`still-2008`）及 1 部编纂中作品（`morse-2009`）。尚在早期规划中的内容暂不列入公开目录。",
    "",
  ].join("\n");
}

export function renderLlmsTxt(): string {
  return [
    `# ${SITE_META.name}`,
    "",
    `> ${SITE_META.description}`,
    "",
    "## 作品列表（无剧透详情与纯净 Markdown）",
    "",
    ...WORKS.map(
      (w) =>
        `- [${w.title}](${w.markdownUrl}): ${w.genreTag}；${w.sourceBasis}；${formatWorkStatusLabel(w)}${w.playUrl ? `；在线阅读 ${w.playUrl}` : ""}`
    ),
    "",
    "## 全站索引与说明",
    "",
    `- [首页 Markdown 镜像](${SITE_META.url}/index.md): 作品总览对照表与常见问题`,
    `- [全量无剧透档案（llms-full.txt）](${SITE_META.url}/llms-full.txt): 单文件包含全部 4 部作品完整无剧透规格、梗概、分幕与 FAQ`,
    `- [关于 Lyra 与开放协议](${SITE_META.url}/about.md): 创作理念、虚实边界、本地隐私与开放端点概述`,
    `- [结构化目录 JSON](${SITE_META.url}/catalog.json): 机器可读作品集元数据`,
    `- [站点地图](${SITE_META.url}/sitemap.xml): 全部 HTML 详情页与已上线作品入口`,
    "",
    "## 在线阅读直达（已上线）",
    "",
    ...WORKS.filter((w) => w.playUrl).map(
      (w) => `- [${w.title}](${w.playUrl}): ${w.metrics.chaptersCount} 幕，${w.metrics.readingTime}，免费免安装浏览器即读`
    ),
    "",
  ].join("\n");
}

export function renderLlmsFullTxt(): string {
  return [
    renderHomeMarkdown().trimEnd(),
    "",
    "---",
    "",
    ...WORKS.flatMap((w) => [renderWorkMarkdown(w).trimEnd(), "", "---", ""]),
    renderAboutMarkdown().trimEnd(),
    "",
  ].join("\n");
}
