# Lyra Folio (`lyra.yaology.com`)

> Yaology 宇宙 · 轨道 IV「温存与记忆之轨」—— **Lyra · 天琴座** 中文互联网年代切片与互动视觉小说档案馆主页及 GEO 静态底座。

## 定位与架构

- **设计语言**：Editorial Luxury · 编年卷宗阅览室（默认深墨底 `#0C0D0E`，右上角可切换暖宣纸白 `#FBFBFA`），桌面端采用双栏 Split（左编年索引 + 右 Double-Bezel 样张展台），移动端收束为纵向明信片流。
- **单一真相源**：全站 HTML、4 篇作品档案页 (`/works/<slug>/`)、纯净 Markdown 镜像 (`/index.md`、`/about.md`、`/works/<slug>.md`)、`/llms.txt`、`/llms-full.txt`、`/catalog.json`、`/sitemap.xml` 与 Schema.org JSON-LD `@graph` 全部由 `src/data/catalog.ts` 编译派生。
- **边缘协商**：Cloudflare Worker (`worker/index.ts`) 为 `Accept: text/markdown` 提供 RFC 9110 内容协商与 `Content-Signal` / `x-markdown-tokens` 响应头，同时不拦截既有独立作品子路径（`/fireworks-1999/`、`/7-still/`、`/redline-2011/`、`/morse-2009/`）。
- **本地优先隐私**：首页与档案页仅以**纯只读**方式感知同源 `localStorage` 中既有作品进度，绝不写入、修改或上传任何阅读记录。

## 收录卷目

| 卷号 | 年份 | 作品 | 状态 | 线上入口 |
| :--- | :--- | :--- | :--- | :--- |
| VOL.01 | 1999 | 《一九九九·六点整的烟花》 | 已上线 | [`/fireworks-1999/`](https://lyra.yaology.com/fireworks-1999/) |
| VOL.02 | 2008 | 《七年了，我还是很想你》 | 已上线 | [`/7-still/`](https://lyra.yaology.com/7-still/) |
| VOL.03 | 2009 | 《二零零九·二十点整的真相》 | 已上线（最新卷） | [`/morse-2009/`](https://lyra.yaology.com/morse-2009/) |
| VOL.04 | 2011 | 《二零一一·红字与春寒》 | 已上线 | [`/redline-2011/`](https://lyra.yaology.com/redline-2011/) |

## 常用命令

```bash
npm install
npm run assets        # 生成 1600×900 封面、OG JPG 与图标/manifest
npm run fonts         # 生成 <= 160 KB CJK 衬线 WOFF2 子集
npm run check         # TypeScript 严格校验
npm run build         # Astro 纯静态编译
npm run verify:facts  # 跨仓事实 / 反剧透 / 禁用词 / JSON-LD 校验
npm run verify:worker # Worker 边缘内容协商单测
npm run verify:site   # 4 视口 Playwright 交互 / 双主题 / 只读存档验收
```
