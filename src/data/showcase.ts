import type { WorkSlug } from "./catalog";

export interface ShowcaseTheme {
  pageBg: string;
  surfaceBg: string;
  surfaceBorder: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  creamTint: string;
  accent: string;
  ctaBg: string;
  ctaInk: string;
  rosterGlow: string;
}

export interface HeroSpriteLayer {
  id: string;
  alt: string;
  slot: "left" | "right" | "center-right";
  depth: number;
  hideOnNarrow?: boolean;
}

export interface ShowcaseBeat {
  id: string;
  eyebrow: string;
  title: string;
  copy: readonly string[];
  alt: string;
  layout: "right" | "left" | "diptych";
  firstId?: string;
  secondId?: string;
  secondAlt?: string;
}

export interface RosterMember {
  id: string;
  name: string;
  role: string;
}

export interface AudioPreview {
  src: string;
  title: string;
  credit: string;
  durationLabel: string;
}

export interface VideoReel {
  mp4Src: string;
  posterWebp: string;
  posterAvif: string;
  caption: string;
  ariaLabel: string;
}

export interface WorkShowcase {
  theme: ShowcaseTheme;
  heroBackdropKind: "cover" | "custom";
  heroBackdropFocal: string;
  heroSprites: readonly HeroSpriteLayer[];
  tagline: string;
  reel?: VideoReel;
  beats: readonly ShowcaseBeat[];
  rosterTitle?: string;
  rosterSubtitle?: string;
  roster?: readonly RosterMember[];
  audioPreview?: AudioPreview;
  footerBoundaryNote: string;
}

export const WORK_SHOWCASES: Record<WorkSlug, WorkShowcase> = {
  "redline-2011": {
    theme: {
      pageBg: "#15181b",
      surfaceBg: "#1e2328",
      surfaceBorder: "rgba(238, 240, 242, 0.12)",
      inkPrimary: "#eef0f2",
      inkSecondary: "#c4c9cf",
      inkMuted: "#9aa2ab",
      creamTint: "#e8d9c8",
      accent: "#eb6860",
      ctaBg: "#f4f1ea",
      ctaInk: "#15181b",
      rosterGlow: "rgba(198, 40, 40, 0.18)",
    },
    heroBackdropKind: "cover",
    heroBackdropFocal: "50% 48%",
    heroSprites: [
      {
        id: "lin_padded_weary",
        alt: "穿着旧棉袄怀抱襁褓的林秀兰",
        slot: "left",
        depth: 0.25,
      },
      {
        id: "lu_2011_tense",
        alt: "神情紧绷攥着手机的陆金川",
        slot: "right",
        depth: 0.42,
      },
    ],
    tagline: "一场失控的善意谎言，与十五年的回旋镖。",
    reel: {
      mp4Src: "/media/redline-2011-reel.mp4",
      posterWebp: "/media/redline-2011-poster.webp",
      posterAvif: "/media/redline-2011-poster.avif",
      caption: "实机画面节选 · 免费免安装，浏览器打开即读",
      ariaLabel: "二零一一·红字与春寒 实机画面预览",
    },
    beats: [
      {
        id: "netcafe",
        eyebrow: "01 · 2011.03 广州",
        title: "一帖沉海",
        copy: [
          "岭南回南天阴雨未停。在城中村网吧幽蓝的屏幕前，走投无路的母亲敲下求助帖，几天过去，帖子沉在无人问津的角落。",
        ],
        alt: "2011 年城中村昏暗网吧里坐在旧显示器前的母亲林秀兰",
        layout: "right",
      },
      {
        id: "desk",
        eyebrow: "02 · 同一晚",
        title: "棋盘上的推手",
        copy: [
          "几公里外的出租屋里，小版主陆金川盯着发白的 CRT 显示器。既然安静地求救没人听见，他打算亲手造一场让全城停步的风暴。",
        ],
        alt: "出租屋书桌前盯着发白 CRT 显示器推演方案的陆金川",
        layout: "left",
      },
      {
        id: "bookcenter",
        eyebrow: "03 · 雨中一公里",
        title: "春寒里的对峙",
        copy: [
          "广州大道中细雨绵绵，纸媒记者周宁在购书中心外拦住去路，递出一张写满疑问的便签。善意与欺骗，从这一刻起再难划清界线。",
        ],
        alt: "雨天购书中心外记者周宁向陆金川递出写满疑问的便签",
        layout: "right",
      },
      {
        id: "boomerang",
        eyebrow: "04 · 2011—2026",
        title: "十五年的回旋镖",
        copy: [
          "从广州街头的一公里，到九年后桂东南雨夜的旧门楣。横跨十五年的多重视角叙事，不替任何一方辩护，也不替任何人定罪。",
        ],
        alt: "细雨中广州大道中抱着襁褓跪行求援的林秀兰与路人双腿",
        firstId: "avenue",
        secondId: "rural",
        secondAlt: "2020 年桂东南雨夜里举伞站在砖屋门外的记录者背影",
        layout: "diptych",
      },
    ],
    rosterTitle: "风暴里的四双眼睛",
    rosterSubtitle: "同一场舆论，在每个人眼里都是不同的账本。",
    roster: [
      { id: "lin_padded_weary", name: "林秀兰", role: "求助母亲" },
      { id: "lu_2011_tense", name: "陆金川", role: "论坛版主" },
      { id: "zhou_trench_neutral", name: "周宁", role: "报社记者" },
      { id: "ahui_vest_cam", name: "阿辉", role: "电视台摄像" },
    ],
    audioPreview: {
      src: "/media/redline-2011-preview.mp3",
      title: "原声 · 阴雨独白",
      credit: "PeriTune (CC BY 4.0)",
      durationLabel: "0:20",
    },
    footerBoundaryNote:
      "取材自 2011—2025 年间真实公共舆论与基层纪实事件，人物、平台与部分场景均作化名与戏剧化处理 · 配乐 PeriTune (CC BY 4.0)",
  },
  "fireworks-1999": {
    theme: {
      pageBg: "#111622",
      surfaceBg: "#192030",
      surfaceBorder: "rgba(244, 241, 234, 0.12)",
      inkPrimary: "#f4f1ea",
      inkSecondary: "#c5cbd6",
      inkMuted: "#98a2b3",
      creamTint: "#f6e2b8",
      accent: "#e5ae5b",
      ctaBg: "#f6e9cc",
      ctaInk: "#111622",
      rosterGlow: "rgba(229, 174, 91, 0.18)",
    },
    heroBackdropKind: "cover",
    heroBackdropFocal: "46% 32%",
    heroSprites: [
      {
        id: "baicai_winter_smile",
        alt: "围着蓝色围巾微笑的白菜",
        slot: "center-right",
        depth: 0.36,
      },
    ],
    tagline: "“白菜，烟花好看吗？”——“好看极了。”",
    reel: {
      mp4Src: "/media/fireworks-1999-reel.mp4",
      posterWebp: "/media/fireworks-1999-poster.webp",
      posterAvif: "/media/fireworks-1999-poster.avif",
      caption: "实机画面节选 · 内置 201 电话卡与千禧年代微交互",
      ariaLabel: "一九九九·六点整的烟花 实机画面预览",
    },
    beats: [
      {
        id: "desk",
        eyebrow: "01 · 1998 深秋",
        title: "桌洞里的纸条",
        copy: [
          "北方小城重点高中的晚自习，一张字迹歪扭的小纸条从邻桌滑过来，拉开了两个高三生笨拙又滚烫的十七岁。",
        ],
        alt: "晚自习教室课桌下悄悄握手的少年与白菜",
        layout: "right",
      },
      {
        id: "church",
        eyebrow: "02 · 平安夜",
        title: "结冰的“圣水”",
        copy: [
          "零下几度的县城教堂外，她鼓着脸戳着盆里结冰的泥水。那时候的冬天很冷，冷到呼出的白气都能替人藏住心事。",
        ],
        alt: "平安夜县城教堂外鼓着脸戳盆里结冰泥水的白菜",
        layout: "left",
      },
      {
        id: "fireworks",
        eyebrow: "03 · 1999 冬夜",
        title: "六点整的操场",
        copy: [
          "十七岁生日夜六点整，操场上空炸开一簇金色烟花。教学楼灯火通明，所有人都转头望向窗外。",
        ],
        alt: "冬夜操场烟花下眼眶含泪微笑的白菜",
        layout: "right",
      },
      {
        id: "station",
        eyebrow: "04 · 1999—2004",
        title: "三百公里与绿皮车",
        copy: [
          "高考后的站台、公用电话亭里的 201 卡、爱华磁带随身听与七条遗憾岔路。在每一次诚恳的选择里，亲手走完这段青春长路。",
        ],
        alt: "站台边绿皮火车车窗探出身挥手告别的白菜",
        layout: "left",
      },
    ],
    rosterTitle: "千禧年前后的老面孔",
    rosterSubtitle: "高三校服、省城宿舍与旧站台，陪你走过横跨几年的春夏秋冬。",
    roster: [
      { id: "baicai_uniform_smile", name: "白菜", role: "邻桌女孩" },
      { id: "teacher_lin_autumn_warm", name: "林老师", role: "高三班主任" },
      { id: "laosi_dorm_grin", name: "老四", role: "大学室友" },
      { id: "candy_cool_smile", name: "糖果", role: "省城同学" },
    ],
    footerBoundaryNote:
      "非商业致敬改编自经典网络长文《高中最疯狂的事情》 · 浏览器 Web Audio 实时合成配乐",
  },
  "still-2008": {
    theme: {
      pageBg: "#1c1613",
      surfaceBg: "#271f1b",
      surfaceBorder: "rgba(245, 239, 230, 0.12)",
      inkPrimary: "#f5efe6",
      inkSecondary: "#cbbeb1",
      inkMuted: "#a49689",
      creamTint: "#f2dcc2",
      accent: "#e09f56",
      ctaBg: "#f5ece0",
      ctaInk: "#1c1613",
      rosterGlow: "rgba(224, 159, 86, 0.18)",
    },
    heroBackdropKind: "custom",
    heroBackdropFocal: "50% 42%",
    heroSprites: [
      {
        id: "her_2005_autumn_smile",
        alt: "穿着棕色短外套与碎花裙微笑的她",
        slot: "center-right",
        depth: 0.36,
      },
    ],
    tagline: "从 2004 年重庆夏末到 2008 年五月，一段记了七年的回忆。",
    reel: {
      mp4Src: "/media/still-2008-reel.mp4",
      posterWebp: "/media/still-2008-poster.webp",
      posterAvif: "/media/still-2008-poster.avif",
      caption: "实机画面节选 · 含十件时代信物收集与双时空回望",
      ariaLabel: "七年了，我还是很想你 实机画面预览",
    },
    beats: [
      {
        id: "sunset",
        eyebrow: "01 · 2004 夏末",
        title: "夕阳里的楼梯口",
        copy: [
          "2015 年深夜无人的办公室里，一段压在心底七年的往事被重新敲下。时间倒流回重庆老楼转角，晚霞正好落在她身上。",
        ],
        alt: "夕阳映照下的重庆老居民楼楼梯转角处微笑的她",
        layout: "right",
      },
      {
        id: "nocturne",
        eyebrow: "02 · 2005 秋雨",
        title: "输液室里的《夜曲》",
        copy: [
          "发烧输液那晚的走廊很静，窗外下着重庆的细雨。她轻靠过来，把分出来的一只耳塞递到你耳边。",
        ],
        alt: "雨夜医院输液室里两人共用一副 MP3 耳机静静靠坐",
        layout: "left",
      },
      {
        id: "crosswalk",
        eyebrow: "03 · 2005 冬",
        title: "周二斑马线",
        copy: [
          "下班提着刚买的菜站在街头，红灯跳绿的那一秒，她顺手挽住你的手臂。没有惊天动地的誓言，只有记了七年的寻常黄昏。",
        ],
        alt: "黄昏街头提着塑料袋穿过斑马线时她挽住他的手臂",
        layout: "right",
      },
      {
        id: "jersey",
        eyebrow: "04 · 2006 夏",
        title: "03 年红色球衣",
        copy: [
          "一件曼联球衣、十件留着温度的时代信物。本作坚持单一既定终点，不架空改写失去，只让回忆里的每一寸细节更清晰。",
        ],
        alt: "夏日操场边穿着红色曼联球衣站在身旁的女孩",
        layout: "left",
      },
    ],
    rosterTitle: "旧帖里走出来的人",
    rosterSubtitle: "按原帖克制留白，女主角全程只称作「她」。",
    roster: [
      { id: "her_2005_autumn_smile", name: "她", role: "重庆故人" },
      { id: "laoda_casual_bro", name: "老大", role: "重庆室友" },
      { id: "chen_football_grin", name: "阿陈", role: "球场老友" },
    ],
    audioPreview: {
      src: "/media/still-2008-preview.mp3",
      title: "原声 · 2015 深夜电钢",
      credit: "PeriTune (CC BY 4.0) / BGMer",
      durationLabel: "0:20",
    },
    footerBoundaryNote:
      "忠于 2015 年 5 月百度贴吧·曼联吧「衫玔」原帖改编 · 配乐 PeriTune (CC BY 4.0) / BGMer",
  },
  "morse-2009": {
    theme: {
      pageBg: "#0f1722",
      surfaceBg: "#172231",
      surfaceBorder: "rgba(236, 242, 248, 0.12)",
      inkPrimary: "#ecf2f8",
      inkSecondary: "#b8c6d6",
      inkMuted: "#8fa2b8",
      creamTint: "#e4dec8",
      accent: "#7fb0dd",
      ctaBg: "#e6eef7",
      ctaInk: "#0f1722",
      rosterGlow: "rgba(127, 176, 221, 0.18)",
    },
    heroBackdropKind: "cover",
    heroBackdropFocal: "54% 38%",
    heroSprites: [],
    tagline: "腊月廿八凌晨四点十二分的一条求助帖，与二十点整前素昧平生的十六小时接力。",
    beats: [
      {
        id: "snow_phone",
        eyebrow: "01 · 2009.01.23 04:12",
        title: "腊月廿八的雪夜",
        copy: [
          "除夕前夕，百度贴吧·密码吧多了一条求救帖。发帖人攥着一串无法用常规方法破译的电码，而对方只给了当晚二十点整的期限。",
        ],
        alt: "2009 年雪夜街头低头看着直板手机屏幕的少年",
        layout: "right",
      },
      {
        id: "notebook",
        eyebrow: "02 · 编纂打磨中",
        title: "十六小时的陌生人接力",
        copy: [
          "一盏台灯、一本草稿、一台旧直板机与五层亲手拆解的拟物道具。为保护未读体验，全部中间推演与谜底严格保密，敬请期待上线。",
        ],
        alt: "温暖台灯光下摊开的草稿笔记本、手表与直板手机",
        layout: "left",
      },
    ],
    footerBoundaryNote:
      "改编自 2009 年 1 月 23 日百度贴吧·密码吧真实求助帖《求救，我已经快想爆了。》 · 编纂打磨中",
  },
};
