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
    tagline: "一场失控的善意谎言，与十五年后的回旋镖。",
    reel: {
      mp4Src: "/media/redline-2011-reel.mp4",
      posterWebp: "/media/redline-2011-poster.webp",
      posterAvif: "/media/redline-2011-poster.avif",
      caption: "实机画面节选 · 免安装，浏览器打开即读",
      ariaLabel: "二零一一·红字与春寒 实机画面预览",
    },
    beats: [
      {
        id: "netcafe",
        eyebrow: "01 · 2011.03 广州",
        title: "石沉大海的求助帖",
        copy: [
          "岭南回南天阴雨未停。走投无路的母亲发起求助帖，几天过去，帖子沉在无人问津的角落。",
        ],
        alt: "2011 年城中村昏暗网吧里坐在旧显示器前的母亲林秀兰",
        layout: "right",
      },
      {
        id: "desk",
        eyebrow: "02 · 同一晚",
        title: "棋盘 & 推手",
        copy: [
          "几公里外的出租屋里，小版主陆金川盯着发白的显示器。既然规规矩矩发帖没人看，他打算换个法子，把全城的目光拉过来。",
        ],
        alt: "出租屋书桌前盯着发白 CRT 显示器推演方案的陆金川",
        layout: "left",
      },
      {
        id: "bookcenter",
        eyebrow: "03 · 雨中一公里",
        title: "春寒里的对峙",
        copy: [
          "善意与欺骗，从这一刻起再难划清界线。",
        ],
        alt: "雨天购书中心外记者周宁向陆金川递出写满疑问的便签",
        layout: "right",
      },
      {
        id: "boomerang",
        eyebrow: "04 · 2011—2026",
        title: "十五年后的回旋镖",
        copy: [
          "横跨十五年的多重视角叙事，不替谁辩护，也不给谁定罪。",
        ],
        alt: "细雨中广州大道中抱着襁褓跪行求援的林秀兰与路人双腿",
        firstId: "avenue",
        secondId: "rural",
        secondAlt: "2020 年桂东南雨夜里举伞站在砖屋门外的记录者背影",
        layout: "diptych",
      },
    ],
    rosterTitle: "风暴里的四个视角",
    rosterSubtitle: "同一件事，不同的视角。",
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
      "取材自 2011—2025 年间真实公共舆论与基层纪实事件，人物、平台与部分场景均作化名与戏剧化处理",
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
      caption: "实机画面节选 · 含 201 电话卡、BP 机等旧物件互动",
      ariaLabel: "一九九九·六点整的烟花 实机画面预览",
    },
    beats: [
      {
        id: "desk",
        eyebrow: "01 · 1998 深秋",
        title: "桌洞里的纸条",
        copy: [
          "晚自习教室课桌下的悄悄握手。",
        ],
        alt: "晚自习教室课桌下悄悄握手的少年与白菜",
        layout: "right",
      },
      {
        id: "church",
        eyebrow: "02 · 平安夜",
        title: "结冰的“圣水”",
        copy: [
          "零下几度的县城教堂外，她鼓着脸戳着盆里结冰的泥水。那时候的冬天很冷，但十七岁的青春却是温暖的。",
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
          "高考完坐绿皮车去了三百公里外的省城。排队打 201 电话卡的寒风、爱华随身听，还有那几条一念之差的岔路。",
        ],
        alt: "站台边绿皮火车车窗探出身挥手告别的白菜",
        layout: "left",
      },
    ],
    rosterTitle: "千禧年前后的老面孔",
    rosterSubtitle: "高三教室、十二人宿舍和旧站台里遇见过的人。",
    roster: [
      { id: "baicai_uniform_smile", name: "白菜", role: "邻桌女孩" },
      { id: "teacher_lin_autumn_warm", name: "林老师", role: "高三班主任" },
      { id: "laosi_dorm_grin", name: "老四", role: "大学室友" },
      { id: "candy_cool_smile", name: "糖果", role: "省城同学" },
    ],
    footerBoundaryNote:
      "非商业致敬改编自经典网络长文《高中最疯狂的事情》",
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
    tagline: "我一直以为 7 年了，已经够久了，有些事情应该会淡忘了，只是每当我开始回忆我还是会很难受，有些事情它一直都在。",
    reel: {
      mp4Src: "/media/still-2008-reel.mp4",
      posterWebp: "/media/still-2008-poster.webp",
      posterAvif: "/media/still-2008-poster.avif",
      caption: "实机画面节选 · 含 10 件旧物收集与原帖对照",
      ariaLabel: "七年了，我还是很想你 实机画面预览",
    },
    beats: [
      {
        id: "sunset",
        eyebrow: "01 · 2004 夏末",
        title: "夕阳里的楼梯口",
        copy: [
          "那会儿正是傍晚，夕阳斜斜照在她脸上，看上去还挺不错。",
        ],
        alt: "夕阳映照下的重庆老居民楼楼梯转角处微笑的她",
        layout: "right",
      },
      {
        id: "nocturne",
        eyebrow: "02 · 2005 秋雨",
        title: "输液室里的《夜曲》",
        copy: [
          "我搬了个凳子坐她旁边，怕她无聊，和她一起听我的MP3。",
        ],
        alt: "雨夜医院输液室里两人共用一副 MP3 耳机静静靠坐",
        layout: "left",
      },
      {
        id: "crosswalk",
        eyebrow: "03 · 2005 冬",
        title: "周二斑马线",
        copy: [
          "她突然两只手挽住了我的右手。世界上幸福的人到处有，终于也算有了我一个。",
        ],
        alt: "黄昏街头提着塑料袋穿过斑马线时她挽住他的手臂，她脸上有笑容，很幸福的笑容。",
        layout: "right",
      },
      {
        id: "jersey",
        eyebrow: "04 · 2006 夏",
        title: "03 年红色球衣",
        copy: [
          "她很得意的对我说，我的魅力是不是很大啊。",
        ],
        alt: "夏日操场边穿着红色曼联球衣站在身旁的女孩",
        layout: "left",
      },
    ],
    rosterTitle: "旧帖里走出来的人",
    rosterSubtitle: "按原帖克制留白。",
    roster: [
      { id: "her_2005_autumn_smile", name: "她", role: "她" },
      { id: "laoda_casual_bro", name: "老大", role: "重庆室友" },
      { id: "chen_football_grin", name: "小陈", role: "球场老友" },
    ],
    audioPreview: {
      src: "/media/still-2008-preview.mp3",
      title: "原声 · 2015 深夜电钢",
      credit: "PeriTune (CC BY 4.0) / BGMer",
      durationLabel: "0:20",
    },
    footerBoundaryNote:
      "忠于 2015 年 5 月百度贴吧·曼联吧「衫玔」原帖改编",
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
    heroBackdropKind: "custom",
    heroBackdropFocal: "50% 45%",
    heroSprites: [
      {
        id: "her_gentle",
        alt: "穿着驼色毛呢大衣围着米色围巾微笑的她",
        slot: "center-right",
        depth: 0.36,
      },
    ],
    tagline: "“求救，我已经快想爆了。”——2009 年腊月廿八凌晨四点十二分，密码吧多了一条求助帖。",
    reel: {
      mp4Src: "/media/morse-2009-reel.mp4",
      posterWebp: "/media/morse-2009-poster.webp",
      posterAvif: "/media/morse-2009-poster.avif",
      caption: "实机画面节选 · 含 2009 XP 桌面贴吧与拟物解密台互动",
      ariaLabel: "二零零九·二十点整的真相 实机画面预览",
    },
    beats: [
      {
        id: "dawn_desk",
        eyebrow: "01 · 2009.01.23 04:12",
        title: "凌晨四点的求助帖",
        copy: [
          "速溶咖啡早凉透了，稿纸撕废了四张。楼道里静得只听见机箱风扇嗡嗡转，他在密码吧敲下《求救，我已经快想爆了。》。",
        ],
        alt: "冬夜台灯下伏案对着笔记本与草稿纸思考的少年背侧插画",
        layout: "right",
      },
      {
        id: "snow_phone",
        eyebrow: "02 · 19:53 雪夜街边",
        title: "捧着直板机倒数八点",
        copy: [
          "腊月廿八晚上雪还在飘。从早到晚十六个小时里，素不相识的吧友一楼接一楼帮他找线索、试解法。",
        ],
        alt: "2009 年雪夜街头低头看着直板手机屏幕的少年",
        layout: "left",
      },
      {
        id: "snow_call",
        eyebrow: "03 · 20:15 路灯下",
        title: "那通四十一分钟的电话",
        copy: [
          "从手机发帖到重新坐回电脑前，原帖里空出了四十一分钟。冬夜路灯下哈出的白气，替那个下午留下了回音。",
        ],
        alt: "雪夜巷口路灯下捧着银色直板手机微笑通话的少年",
        layout: "right",
      },
      {
        id: "notebook",
        eyebrow: "04 · 她的横格草稿本",
        title: "十六小时后的回音",
        copy: [
          "为保留拆谜的乐趣，这里不写推演过程和谜底。通关后解锁 60 秒反向视角、270 楼原帖存档与可分享的 2026 加密信笺。",
        ],
        alt: "温暖台灯光下摊开的草稿笔记本、手表与直板手机",
        layout: "left",
      },
    ],
    footerBoundaryNote:
      "改编自 2009 年 1 月 23 日百度贴吧·密码吧真实求助帖《求救，我已经快想爆了。》",
  },
};
