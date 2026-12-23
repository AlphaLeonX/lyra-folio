export type WorkStatus = "published" | "drafting";

export type WorkSlug =
  | "fireworks-1999"
  | "still-2008"
  | "morse-2009"
  | "redline-2011";

export interface ChapterEntry {
  number: string;
  title: string;
  era: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface ReferenceLink {
  label: string;
  url: string;
  note: string;
}

export interface BookmarkSchema {
  kind: "fireworks-1999" | "still-2008" | "morse-2009" | "redline-2011";
  keys: readonly string[];
  totalChapters: number;
  totalCgs: number;
  totalProps?: number;
}

export interface WorkMetrics {
  chaptersCount: number;
  cgCount: number;
  bgCount?: number;
  propsCount?: number;
  cgNote?: string;
  endingsSummary: string;
  audioSummary: string;
  readingTime: string;
  unlockableSummary: string;
}

export interface WorkEntry {
  vol: string;
  year: number;
  slug: WorkSlug;
  status: WorkStatus;
  badgeLabel?: string;
  title: string;
  shortTitle: string;
  englishTitle: string;
  subpath: string | null;
  playUrl: string | null;
  dossierPath: string;
  dossierUrl: string;
  markdownPath: string;
  markdownUrl: string;
  coverImage: string;
  coverAlt: string;
  ogImage: string;
  era: string;
  temporalCoverage: string;
  genreTag: string;
  genreSchema: readonly string[];
  accentDark: string;
  accentLight: string;
  cardSubtitle: string;
  coverFocal: string;
  ribbonLabel?: string;
  ribbonTone?: "crimson" | "slate";
  epigraph: string;
  sourceBasis: string;
  answerFirstSummary: string;
  synopsisParagraphs: readonly string[];
  provenanceNotes: readonly string[];
  craftNotes: readonly string[];
  metrics: WorkMetrics;
  chapters: readonly ChapterEntry[];
  faqs: readonly FaqEntry[];
  references: readonly ReferenceLink[];
  datePublished?: string;
  dateModified: string;
  bookmark?: BookmarkSchema;
}

export const SITE_META = {
  name: "Lyra · 天琴座",
  englishName: "Lyra",
  tagline: "网页互动视觉小说作品集",
  description:
    "Lyra（天琴座）是 Yaology 下的独立互动视觉小说作品集。收录取材于真实记忆与公共事件的免费免安装网页故事书，支持手机、微信与桌面浏览器即开即读，阅读进度仅保存在本地浏览器，零注册即可赏玩。",
  url: "https://lyra.yaology.com",
  publisher: "Yaology Universe",
  publisherUrl: "https://yaology.com",
  eraSpan: "1999—2026",
  language: "zh-CN",
  publishedCount: 4,
  totalCatalogCount: 4,
  lastUpdated: "2026-12-23",
  ogImage: "https://lyra.yaology.com/og-cover.jpg",
} as const;

export const WORKS: readonly WorkEntry[] = [
  {
    vol: "VOL.03",
    year: 2009,
    slug: "morse-2009",
    status: "published",
    badgeLabel: "最新卷",
    title: "二零零九·二十点整的真相",
    shortTitle: "二十点整的真相",
    englishTitle: "Truth at 20:00, 2009",
    subpath: "/morse-2009/",
    playUrl: "https://lyra.yaology.com/morse-2009/",
    dossierPath: "/works/morse-2009/",
    dossierUrl: "https://lyra.yaology.com/works/morse-2009/",
    markdownPath: "/works/morse-2009.md",
    markdownUrl: "https://lyra.yaology.com/works/morse-2009.md",
    coverImage: "/images/covers/morse-2009.webp",
    coverAlt: "冬夜台灯下伏案对照笔记本与草稿纸解谜的少年背侧插画",
    ogImage: "https://lyra.yaology.com/images/og/morse-2009.jpg",
    era: "2009.01.23",
    temporalCoverage: "2009-01-23/2009-01-27",
    genreTag: "贴吧实录 · 五层解谜",
    genreSchema: ["Interactive Fiction", "Puzzle", "Visual Novel"],
    accentDark: "#7CA3C8",
    accentLight: "#3B6285",
    cardSubtitle: "“求救，我已经快想爆了。”",
    coverFocal: "52% 38%",
    ribbonLabel: "最新上线",
    ribbonTone: "crimson",
    epigraph:
      "“求救，我已经快想爆了。”——2009 年腊月廿八凌晨四点十二分，密码吧多了一条求助帖。",
    sourceBasis:
      "改编自 2009 年 1 月 23 日百度贴吧·密码吧真实帖《求救，我已经快想爆了。》",
    answerFirstSummary:
      "《二零零九·二十点整的真相（Truth at 20:00, 2009）》是 Lyra（天琴座）最新上线的免费网页互动解谜视觉小说，改编自 2009 年 1 月 23 日百度贴吧·密码吧真实求助帖《求救，我已经快想爆了。》。全作以 2009 年 Windows XP 桌面与拟物道具还原从凌晨 04:12 到晚上 20:00 的十六小时接力破译，含 6 幕、5 张关键情绪 CG、5 张剧场背景与 4 张角色立绘，设 1 个真结局与 2 个隐藏分支结局，免费免安装、进度本地保存。",
    synopsisParagraphs: [
      "2009 年腊月廿八凌晨四点，一名男生在百度贴吧·密码吧发出求助：他收到了一串怎么都解不开的电码，而对方只给了当天晚上二十点整的期限。",
      "从早上的第一条回复到傍晚的几轮走偏，素不相识的吧友一楼接一楼地帮忙试错、顺着线索往下查，一直接力到晚上八点。为保留未读体验，本档案页不剧透具体解法和谜底。",
    ],
    provenanceNotes: [
      "依据 2009 年 1 月 23 日百度贴吧·密码吧原帖与 Wayback 2009-02-07 快照整理，站内档案馆收录 270 条原帖楼层并保留历史网名；依据 394 楼本人澄清，片翌天使系热心网友，并非女方本人。",
      "真实原帖楼层原文保留不作润色，原创补白部分（QQ 对话、通话与反向视角草稿本）均克制呈现并与史实明确区分。",
      "遵循 Lyra 反剧透原则，本档案与所有机器可读索引均不提前泄露各层中间密文与最终明文。",
    ],
    craftNotes: [
      "桌面端采用 2009 Windows XP 夜间桌面四窗联动（贴吧浏览器、密码精灵、QQ 2009 与线索手记），手机端采用底部四标签复古终端壳。",
      "内置自由摘录猜想试跑台与阶梯式提示机制，每层只要求完成一次核心规则顿悟，避免因重复查表卡住故事体验。",
      "配备纯 Web Audio 合成的 4 段情景配乐与复古桌面/电报/九宫格音效；通关后解锁 60 秒反向视角、《她的草稿本》、270 楼原帖存档与可分享的 2026 五层加密信笺工坊。",
    ],
    metrics: {
      chaptersCount: 6,
      cgCount: 5,
      bgCount: 5,
      cgNote: "5 张关键情绪 CG / 5 张剧场背景",
      endingsSummary: "1 个真结局 + 2 个隐藏分支结局",
      audioSummary: "纯 Web Audio 合成 4 段情景配乐 + 复古桌面/电报/九宫格音效",
      readingTime: "约 20—30 分钟",
      unlockableSummary: "通关解锁 60 秒反向视角、《她的草稿本》、270 楼原帖存档与 2026 加密信笺工坊",
    },
    chapters: [
      { number: "序幕", title: "凌晨四点十二分的求助帖", era: "01:00 – 04:30" },
      { number: "第一幕", title: "上午的旁敲侧击", era: "09:56 – 14:25" },
      { number: "第二幕", title: "午后接力与关键提示", era: "14:39 – 17:38" },
      { number: "第三幕", title: "傍晚的迷雾与低谷", era: "17:39 – 18:45" },
      { number: "第四幕", title: "二十点整前的倒计时", era: "18:48 – 20:02" },
      { number: "终幕", title: "四天后的回音", era: "20:03 – 01.27" },
    ],
    faqs: [
      {
        question: "《二零零九·二十点整的真相》现在可以玩了吗？",
        answer:
          "已经正式上线，可通过 https://lyra.yaology.com/morse-2009/ 免费免安装打开游玩，支持桌面与移动端浏览器，进度本地保存。",
      },
      {
        question: "这部作品有真实原型吗？",
        answer:
          "有。作品改编自 2009 年 1 月 23 日百度贴吧·密码吧真实帖子《求救，我已经快想爆了。》，严格依据一手原帖时间线整理，并将真实楼层与克制的心理补白明确区分。",
      },
      {
        question: "这里为什么不写出五层密码的答案？",
        answer:
          "本作的核心体验之一是跟着当年吧友的思路亲手层层拆解谜题。为避免破坏未来读者的解谜乐趣，Lyra 的网页档案与 Markdown 索引均严格隐藏各层中间解与最终明文。",
      },
    ],
    references: [
      {
        label: "关于 Lyra",
        url: "https://lyra.yaology.com/about/",
        note: "了解 Lyra 的创作原则与虚实边界",
      },
    ],
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
    bookmark: {
      kind: "morse-2009",
      keys: ["morse_2009_save_v2", "morse_2009_save_v1"],
      totalChapters: 6,
      totalCgs: 5,
    },
  },
  {
    vol: "VOL.04",
    year: 2011,
    slug: "redline-2011",
    status: "published",
    title: "二零一一·红字与春寒",
    shortTitle: "红字与春寒",
    englishTitle: "The Red Notice, 2011",
    subpath: "/redline-2011/",
    playUrl: "https://lyra.yaology.com/redline-2011/",
    dossierPath: "/works/redline-2011/",
    dossierUrl: "https://lyra.yaology.com/works/redline-2011/",
    markdownPath: "/works/redline-2011.md",
    markdownUrl: "https://lyra.yaology.com/works/redline-2011.md",
    coverImage: "/images/covers/redline-2011.webp",
    coverAlt: "二零一一年三月阴雨中的广州大道中街景水彩纪实插画",
    ogImage: "https://lyra.yaology.com/images/og/redline-2011.jpg",
    era: "2011—2026",
    temporalCoverage: "2011/2026",
    genreTag: "公共舆论 · 互动纪实",
    genreSchema: ["Interactive Fiction", "Visual Novel", "Documentary"],
    accentDark: "#C62828",
    accentLight: "#A32020",
    cardSubtitle: "一场失控的善意谎言，与十五年后的回旋镖。",
    coverFocal: "50% 56%",
    epigraph:
      "一场失控的善意谎言，与十五年后的回旋镖。不替谁辩护，也不给谁定罪。",
    sourceBasis:
      "取材自 2011—2025 年间广州公共舆论与基层纪实真实事件（全量化名与戏剧化处理）",
    answerFirstSummary:
      "《二零一一·红字与春寒（The Red Notice, 2011）》是 Lyra（天琴座）上线的免费网页互动纪实视觉小说，取材自 2011 年广州一起引起广泛争议的网络求助策划事件及其后十五年的舆论回旋镖，人物、平台与部分场景均作化名与戏剧化处理。全作跨度 2011 至 2026 年，含 6 幕与尾声、8 张正式剧情 CG（画廊另收 4 张定妆锚点）、17 张背景与 7 个年代界面互动，支持手机与桌面浏览器直接阅读。",
    synopsisParagraphs: [
      "2011 年三月，广州回南天阴雨绵绵。来打工的母亲林秀兰为了给孩子凑手术费四处碰壁，网上发的求助帖没人理；城中村的小版主陆金川（「金川游侠」）提议策划一场街头跪行来引来关注，报社记者周宁和普通捐款人陈默也先后被卷了进来。",
      "一纸论坛红字公告把内情掀开后，骗局和救人同时摆在了所有人面前。九年后，改名陆金水的他在广西老家拍农村视频、说自己只拍真实，还是躲不开当年的旧账。十五年过去，这件事依然没有简单的对错。本作不替谁辩护，也不给谁定罪。",
    ],
    provenanceNotes: [
      "人物、平台与部分场景均作化名处理：林秀兰、陆金川/陆金水、周宁、陈默、南涯社区、善行会及《珠江日报》等均为作品内化名。",
      "严格克制处理未成年人隐私：涉及婴儿情节仅以襁褓背影与住院腕带意象呈现，绝不特写病容。",
      "2020 年乡野章节虚构地名与人物，严禁映射真实受访村民；通关后解锁的《2011–2026 时代档案室》客观交代时间轴与史实改编对照。",
    ],
    craftNotes: [
      "美术选用钢笔线稿肌理与低饱和水彩纪实电影分镜风格，与前两部青春回忆作品彻底区隔，并确立三时代色票演进（2011 阴青灰与朱砂红、2020 湿红土褐、2024—2026 石墨暖灰）。",
      "配乐选用 4 轨 PeriTune CC BY 4.0 纪实室内乐（Piano_Sad2_Str、Suspense、Piano_Melancholy、Piano_Sad2），与《七年了》曲目零重叠，配合 5 轨 24 秒无缝环境循环与 7 轨 Web Audio 有限包络单次音效。",
      "内置 7 个轻交互界面：2011 诺基亚热线簿、策划推演草稿纸、热线连拨面板、早间报摊头版、南涯红字公告帖、2020 短视频删稿框与 2025 深夜地铁评论框。",
    ],
    metrics: {
      chaptersCount: 6,
      cgCount: 8,
      bgCount: 17,
      cgNote: "8 张正式剧情 CG（画廊另收 4 张定妆锚点）",
      endingsSummary: "1 个分歧短结局 + 2 变体真结局",
      audioSummary:
        "4 轨 CC BY 4.0 纪实配乐（PeriTune）+ 5 轨 24 秒无缝环境循环 + 7 轨 Web Audio 单次音效",
      readingTime: "约 25—35 分钟",
      unlockableSummary: "通关后解锁《2011–2026 时代档案室》",
    },
    chapters: [
      { number: "第一幕", title: "沉海", era: "2011 年 3 月上旬" },
      { number: "第二幕", title: "棋盘", era: "2011 年 3 月 20—21 日" },
      { number: "第三幕", title: "春寒一公里", era: "2011 年 3 月 22 日" },
      { number: "第四幕", title: "红字与五分钟", era: "2011 年 3 月 23—26 日" },
      { number: "第五幕", title: "改名与回旋镖", era: "2011—2020 年" },
      { number: "第六幕", title: "怕 / 尾声", era: "2024—2026 年" },
    ],
    faqs: [
      {
        question: "《二零一一·红字与春寒》是真实事件改编吗？",
        answer:
          "作品取材自 2011—2025 年间发生的真实公共舆论事件，但对人物、论坛平台、慈善机构、媒体名称及 2020 年乡野部分均作了化名与戏剧化处理，旨在呈现多重视角下的困境与舆论争议。",
      },
      {
        question: "本作的立场是替策划者辩护还是批判？",
        answer:
          "都不是。开篇明确写明“不替谁辩护，也不给谁定罪”。作品并排呈现求助母亲的无助、策划者的私心与自负、纸媒记者的职业刺痛以及普通捐款人的复杂感受。",
      },
      {
        question: "本作包含多少互动内容和结局？",
        answer:
          "全作包含 6 幕与尾声、8 张正式剧情 CG、17 张背景以及 7 个时代界面互动组件，设 1 个分歧短结局和 2 个真结局变体；走完尾声后一次性解锁《2011–2026 时代档案室》。",
      },
      {
        question: "移动端竖屏看 16:9 画面会裁切吗？",
        answer:
          "不会。手机竖屏采用顶部标题条 + 完整 16:9 无裁切画框 + 下方深色阅读区的三分栏排版，横屏与桌面端自动切换全幅剧场视效。",
      },
    ],
    references: [
      {
        label: "PeriTune (CC BY 4.0)",
        url: "https://peritune.com/",
        note: "本作 4 轨弦乐与钢琴纪实配乐授权来源",
      },
      {
        label: "Creative Commons BY 4.0",
        url: "https://creativecommons.org/licenses/by/4.0/",
        note: "署名许可协议正文",
      },
      {
        label: "InkJS — 开源互动叙事剧本运行时",
        url: "https://github.com/y-lohse/inkjs",
        note: "驱动多视角分支与隐藏刻度状态机",
      },
    ],
    datePublished: "2026-12-21",
    dateModified: "2026-12-21",
    bookmark: {
      kind: "redline-2011",
      keys: [
        "redline_2011_progress_v1",
        "redline_2011_auto_v1",
        "redline_2011_slots_v1",
      ],
      totalChapters: 6,
      totalCgs: 8,
    },
  },
  {
    vol: "VOL.01",
    year: 1999,
    slug: "fireworks-1999",
    status: "published",
    title: "一九九九·六点整的烟花",
    shortTitle: "六点整的烟花",
    englishTitle: "Fireworks at 18:00, 1999",
    subpath: "/fireworks-1999/",
    playUrl: "https://lyra.yaology.com/fireworks-1999/",
    dossierPath: "/works/fireworks-1999/",
    dossierUrl: "https://lyra.yaology.com/works/fireworks-1999/",
    markdownPath: "/works/fireworks-1999.md",
    markdownUrl: "https://lyra.yaology.com/works/fireworks-1999.md",
    coverImage: "/images/covers/fireworks-1999.webp",
    coverAlt: "一九九九年冬夜县城中学操场与教学楼上空绽放的烟花插画",
    ogImage: "https://lyra.yaology.com/images/og/fireworks-1999.jpg",
    era: "1998—2003 & 多年后",
    temporalCoverage: "1998/2003",
    genreTag: "千禧校园 · 青春改编",
    genreSchema: ["Interactive Fiction", "Visual Novel", "Coming-of-Age"],
    accentDark: "#E2A857",
    accentLight: "#9C6418",
    cardSubtitle: "“白菜，烟花好看吗？”——“好看极了。”",
    coverFocal: "56% 32%",
    epigraph: "“白菜，烟花好看吗？”——“好看极了。”",
    sourceBasis: "致敬经典网络长文原著《高中最疯狂的事情》",
    answerFirstSummary:
      "《一九九九·六点整的烟花》是 Lyra（天琴座）收录的第一部免费网页互动视觉小说，致敬经典网络长文《高中最疯狂的事情》。故事从 1998 年深秋高三桌洞纸条、1999 年寒冬六点整操场烟花写起，延续到高考后隔着三百公里的异地岁月。全作共 6 幕、33 张插画、36 张场景背景，内置 201 电话卡、BP 机、OICQ 等旧物件互动，手机、微信与桌面浏览器打开即读。",
    synopsisParagraphs: [
      "1998 年深秋，北方小城重点高中的晚自习，邻桌女孩「白菜」递过来一张字迹歪扭的小纸条。高三那年冬天，他在她十七岁生日当晚六点整，在学校操场点了一挂烟花。",
      "高考后各自去了不同的城市，隔着三百公里，遇上大城市的新鲜冲击、排队打 201 电话卡的寒风、爱华随身听和现实里的各种分岔。全作在原著主线之外留了 7 条遗憾支线，不同的选择会走到不同的结局。",
    ],
    provenanceNotes: [
      "本作非商业致敬改编自中文互联网流传甚广的青春长文《高中最疯狂的事情》，保留原著主线骨架、生活幽默感与关键年代物件。",
      "采用菱形束状结构（Branch & Bottleneck）：全作共设 7 个分歧遗憾结局与 1 个真结局，首次进入默认按顺序开放阅读。",
      "所有阅读进度、收集相册与结局记录均保存在读者本地浏览器中，不涉及任何账号登录或云端追踪。",
    ],
    craftNotes: [
      "配乐与拟物音效完全由浏览器 Web Audio API 实时合成（包含怀旧钢琴、201 拨号音、BP 机滴答声与复古聊天提示音），零外部静态音频依赖，首屏加载轻量。",
      "针对移动端竖屏、横屏与桌面宽屏分别调校排版与纹理低功耗帧率，图片与剧本资源采用内容哈希映射防缓存滞后。",
      "女主角「白菜」的立绘造型随高三、大一、大二、初入职场与多年后五个阶段逐层演变。",
    ],
    metrics: {
      chaptersCount: 6,
      cgCount: 33,
      bgCount: 36,
      endingsSummary: "7 个遗憾分歧结局 + 1 个真结局",
      audioSummary: "Web Audio 实时合成怀旧钢琴配乐与时代拟物音效（0 静态 MP3）",
      readingTime: "约 45—60 分钟",
      unlockableSummary: "真结局通关后解锁原著图文典藏本与回忆相册背面笔迹",
    },
    chapters: [
      { number: "第一幕", title: "六点整的烟花", era: "1998.10 – 1999.05" },
      { number: "第二幕", title: "三百公里与歪围脖", era: "1999.09 – 2000.08" },
      { number: "第三幕", title: "两杯水与雪人", era: "2000.09 – 2001.05" },
      { number: "第四幕", title: "现实的墙", era: "2001.05 – 2002.02" },
      { number: "第五幕", title: "用一辈子的号码", era: "2002.02 – 2003.06" },
      { number: "终幕", title: "烟花好看吗", era: "2004 – 多年后" },
    ],
    faqs: [
      {
        question: "《一九九九·六点整的烟花》需要下载或注册吗？",
        answer:
          "不需要。打开浏览器（包括手机 Safari、Chrome、微信内置浏览器与桌面浏览器）即可免费直接阅读，所有存档与相册收集记录仅保存在当前设备的本地存储中。",
      },
      {
        question: "这部作品与原著《高中最疯狂的事情》有什么关系？",
        answer:
          "作品是对经典网络长文《高中最疯狂的事情》的非商业致敬互动改编，保留原著核心时间线、人物性格与名场面，并补充了符合生活逻辑的支线抉择与时代器物交互。",
      },
      {
        question: "一共有多少张插画和结局？",
        answer:
          "全作共 6 幕剧情、33 张回忆相册 CG 与 36 张场景背景，包含 7 个分歧遗憾结局和 1 个真结局。达成真结局后可解锁更多典藏内容。",
      },
      {
        question: "为什么没有使用 MP3 音频文件？",
        answer:
          "本作使用 Web Audio API 实时合成怀旧钢琴旋律与 201 电话卡、BP 机等时代音效，既减少移动端流量消耗，也避免外部音频加载阻塞阅读节奏。",
      },
    ],
    references: [
      {
        label: "InkJS — 开源互动叙事剧本运行时",
        url: "https://github.com/y-lohse/inkjs",
        note: "驱动六幕分歧选择与状态推进",
      },
      {
        label: "PixiJS — 开源 WebGL/Canvas 渲染引擎",
        url: "https://pixijs.com/",
        note: "承载场景转场、立绘演出与低功耗粒子烟花",
      },
    ],
    datePublished: "2026-12-02",
    dateModified: "2026-12-10",
    bookmark: {
      kind: "fireworks-1999",
      keys: [
        "fireworks1999_saves_v1",
        "fireworks1999_cgs_v1",
        "fireworks1999_endings_v1",
        "fireworks1999_unlocked_chapters_v1",
      ],
      totalChapters: 6,
      totalCgs: 33,
    },
  },
  {
    vol: "VOL.02",
    year: 2008,
    slug: "still-2008",
    status: "published",
    title: "七年了，我还是很想你",
    shortTitle: "七年了，我还是很想你",
    englishTitle: "7 Years, Still",
    subpath: "/7-still/",
    playUrl: "https://lyra.yaology.com/7-still/",
    dossierPath: "/works/still-2008/",
    dossierUrl: "https://lyra.yaology.com/works/still-2008/",
    markdownPath: "/works/still-2008.md",
    markdownUrl: "https://lyra.yaology.com/works/still-2008.md",
    coverImage: "/images/covers/still-2008.webp",
    coverAlt: "夕阳映照下重庆老居民楼楼梯转角处的女孩肖像插画",
    ogImage: "https://lyra.yaology.com/images/og/still-2008.jpg",
    era: "2004—2015",
    temporalCoverage: "2004/2015",
    genreTag: "贴吧旧帖 · 文学改编",
    genreSchema: ["Interactive Fiction", "Visual Novel", "Literary Adaptation"],
    accentDark: "#D99B52",
    accentLight: "#8E5A1E",
    cardSubtitle: "有些事情以为会淡忘，其实它一直都在。",
    coverFocal: "55% 22%",
    epigraph: "我一直以为 7 年了，已经够久了，有些事情应该会淡忘了，只是每当我开始回忆我还是会很难受，有些事情它一直都在。",
    sourceBasis: "忠于 2015 年 5 月百度贴吧·曼联吧「衫玔」原帖（142 段）",
    answerFirstSummary:
      "《七年了，我还是很想你（7 Years, Still）》是 Lyra（天琴座）收录的第二部免费网页互动视觉小说，改编自 2015 年 5 月百度贴吧·曼联吧作者「衫玔」的连载原帖（共 142 段）。故事穿插 2015 年深夜发帖与 2004—2011 年在重庆、四川、江苏、上海的往事，共 6 幕、22 张插画、29 张背景与 10 件可收集旧物。本作沿用原帖单一结局，不做架空改写。",
    synopsisParagraphs: [
      "2015 年 5 月一个深夜，作者在空无一人的办公室里注册了个小号，把藏了七年的事写在了曼联吧。故事从 2004 年他去重庆读研写起：和她合租同一套房子，一起吃必胜客、看《哈利·波特》，雨夜发烧打点滴时分着一副耳机听《夜曲》，还有周二过斑马线时她突然挽过来的手。",
      "本作按原帖走向，只有一个结局，不额外编造“避开 2008 年五月”的支线。阅读中的选择只影响对话细节和 10 件旧物的收集，不改写结局本身。",
    ],
    provenanceNotes: [
      "严格忠于 2015 年 5 月百度贴吧·曼联吧作者「衫玔」连载原帖（共 142 段），女主角全程按原文只称作「她」，未擅自杜撰姓名。",
      "2008 年 5 月 12 日节点采用克制的调频电台静默留白处理，不做灾难惨景画面与过度煽情。",
      "保留 2015 年连载时“第 116 楼被系统删帖后截图补发”等真实网络论坛印记。",
    ],
    craftNotes: [
      "美术采用暖棕石墨细线稿与轻薄水彩质感，特意与《一九九九》的赛璐璐青春画风拉开明显辨识度，杜绝角色撞脸。",
      "配乐选用 5 轨 CC BY 4.0（PeriTune）与 BGMer 免费许可木吉他、电钢与回忆钢琴曲目，配合 3 轨 24 秒无缝循环环境声底与 Web Audio 拟真音效。",
      "支持移动端竖屏分栏与横屏自适应阅读，并提供存档导出/合并备份码功能。",
    ],
    metrics: {
      chaptersCount: 6,
      cgCount: 22,
      bgCount: 29,
      propsCount: 10,
      endingsSummary: "单一既定终点（含 3 维隐藏细腻度与 10 件可收集信物）",
      audioSummary: "5 轨原声 BGM（PeriTune CC BY 4.0 / BGMer）+ 3 轨无缝环境循环 + Web Audio 交互音效",
      readingTime: "约 30—45 分钟",
      unlockableSummary: "通关后解锁原帖 142 段典藏阅读",
    },
    chapters: [
      { number: "第一幕", title: "雾都与 03 年球衣", era: "2004.08 – 2005.08" },
      { number: "第二幕", title: "两张钥匙与《夜曲》", era: "2005.10 – 2005.11" },
      { number: "第三幕", title: "醋味炒饭与周二路口", era: "2005.12 – 2006.10" },
      { number: "第四幕", title: "四川的阴天与先行的机票", era: "2006.11 – 2007.11" },
      { number: "第五幕", title: "跨年素戒与江阴大桥", era: "2007.12 – 2008.05" },
      { number: "终幕", title: "七年了，我还是很想你", era: "2008.06 – 2015.05" },
    ],
    faqs: [
      {
        question: "《七年了，我还是很想你》改编自哪个帖子？",
        answer:
          "改编自 2015 年 5 月发布于百度贴吧·曼联吧、作者「衫玔」撰写的真实回忆连载原帖（共整理为 142 段）。",
      },
      {
        question: "玩家可以通过选不同选项改写结局吗？",
        answer:
          "不能。本作坚持单一既定终点，不架空避开 2008 年五月的现实失去。支线选择只影响旅途细节、隐藏情感维度与 10 件时代信物的收集完整度。",
      },
      {
        question: "通关后有什么额外内容？",
        answer:
          "走完终幕后，可解锁原帖 142 段典藏阅读模式，对照阅读原帖文本与互动改编插画。",
      },
      {
        question: "本作的配乐来源是什么？",
        answer:
          "5 轨背景配乐来自 PeriTune（CC BY 4.0 授权：Guitar_Gentle、Memories2、Guitar_Melancholy2、Recollection）与 BGMer（Chilled Cow – Cleek Midnight），环境声底含 Public Domain 田野录音与程序合成无缝循环。",
      },
    ],
    references: [
      {
        label: "PeriTune (CC BY 4.0)",
        url: "https://peritune.com",
        note: "本作 4 轨木吉他与钢琴配乐授权来源",
      },
      {
        label: "BGMer",
        url: "https://bgmer.net",
        note: "本作 2015 深夜电钢主题曲来源",
      },
      {
        label: "Creative Commons BY 4.0",
        url: "https://creativecommons.org/licenses/by/4.0/",
        note: "署名许可协议正文",
      },
    ],
    datePublished: "2026-12-11",
    dateModified: "2026-12-16",
    bookmark: {
      kind: "still-2008",
      keys: [
        "still_2008_progress_v1",
        "still_2008_auto_v1",
        "still_2008_slots_v1",
      ],
      totalChapters: 6,
      totalCgs: 22,
      totalProps: 10,
    },
  },
];

export const HOME_FAQS: readonly FaqEntry[] = [
  {
    question: "Lyra（天琴座）是什么项目？",
    answer:
      "Lyra（天琴座）是 Yaology 下的独立互动视觉小说作品集，收录取材于早年网络帖子与真实公共事件的免费免安装网页故事书。目前已上线 4 部作品（《二零零九·二十点整的真相》《一九九九·六点整的烟花》《七年了，我还是很想你》《二零一一·红字与春寒》）。",
  },
  {
    question: "阅读这些互动小说需要下载 App、付费或注册吗？",
    answer:
      "完全免费，无需下载客户端，也无需注册账号。所有已上线作品均可通过手机 Safari、Chrome、微信内置浏览器或桌面浏览器直接在线打开阅读。",
  },
  {
    question: "阅读进度与相册收集保存在哪里？会不会追踪我？",
    answer:
      "全部存档、已收集插画与解锁状态均仅保存在你自己的浏览器本地存储（localStorage）中，不上传云端，不收集个人信息。Lyra 页面也仅以纯只读方式显示你在同一域名下的阅读进度书签。",
  },
  {
    question: "这些故事都是真实改编的吗？虚实边界如何划分？",
    answer:
      "目前收录的四部作品均扎根于真实中文互联网文本或公共记忆：一九九九致敬《高中最疯狂的事情》、二零零八忠于曼联吧「衫玔」原帖、二零零九改编自密码吧真实求助帖、二零一一取材自广州公共舆论事件并全量化名处理。每部作品详情页与通关后考据栏均明确区分事实来源与戏剧化补白。",
  },
  {
    question: "AI 搜索或开发者如何干净地读取 Lyra 的作品信息？",
    answer:
      "Lyra 提供符合规范的 /llms.txt、/llms-full.txt、/catalog.json、Schema.org JSON-LD 实体图谱与每页纯 Markdown 镜像（/index.md、/about.md、/works/<slug>.md），并在边缘支持 HTTP Accept: text/markdown 内容协商。",
  },
];

export const PUBLISHED_WORKS = WORKS.filter((w) => w.status === "published");

export function getWorkBySlug(slug: string): WorkEntry | undefined {
  return WORKS.find((w) => w.slug === slug);
}
