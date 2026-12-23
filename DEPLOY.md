# Lyra Folio 部署与运维指南

线上主地址：**`https://lyra.yaology.com/`**  
Cloudflare Worker 名称：**`lyra-folio`**（Static Assets + 边缘内容协商）

---

## 一、路由与子路径隔离架构

| 路径匹配 | 接管 Worker | 说明 |
| :--- | :--- | :--- |
| `lyra.yaology.com/fireworks-1999*` | `lyra-fireworks-proxy` | 更具体路由，独立转发至 `fireworks-1999.pages.dev` |
| `lyra.yaology.com/7-still*` | `lyra-7-still-proxy` | 更具体路由，独立转发至 `still-2008.pages.dev` |
| `lyra.yaology.com/redline-2011*` | `redline-2011-proxy` | 更具体路由，独立转发至 `redline-2011.pages.dev` |
| `lyra.yaology.com/morse-2009*` | `morse-2009-proxy` | 更具体路由，独立转发至 `morse-2009.pages.dev` |
| `lyra.yaology.com/*` | **`lyra-folio`** | 兜底接管主页、`/works/*`、`/about/`、`/llms.txt`、`Accept: text/markdown` 协商等 |

[worker/index.ts](./worker/index.ts) 内部亦显式跳过 `/fireworks-1999`、`/7-still`、`/redline-2011`、`/morse-2009` 前缀，形成双重隔离。

---

## 二、GitHub Actions Secrets

仓库：`AlphaLeonX/lyra-folio`（`main` 分支）  
自动部署流：[.github/workflows/deploy.yml](./.github/workflows/deploy.yml)

在 `Settings → Secrets and variables → Actions` 配置：
- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare 账号 ID（已预配置）
- `CLOUDFLARE_API_TOKEN`（或 `CLOUDFLARE_WORKER_API_TOKEN`）：需具备 `Workers Scripts: Edit` 与 `Workers Routes: Edit`（`yaology.com` Zone）权限。配置完成后，每次推送 `main` 将自动完成 `check → build → verify:facts → verify:worker → wrangler deploy`。

---

## 三、手工部署与回滚

```bash
npm run check
npm run build
npm run verify:facts
npm run verify:worker
wrangler deploy
```

回滚方式：
- 执行 `git revert <commit>` 推送到 `main` 重新发布；
- 或在 Cloudflare Dashboard **Workers & Pages → `lyra-folio` → Deployments / Versions** 中切回上一正常版本。

---

## 四、Cloudflare AI 爬虫策略核查

本项目面向公开读者与 AI 检索开放，[robots.txt](https://lyra.yaology.com/robots.txt) 显式放行 `OAI-SearchBot`、`PerplexityBot`、`ClaudeBot`、`Baiduspider`、`Bytespider`、`Google-Extended` 等。  
如果线上探针发现某 AI User-Agent 返回 `403` 或挑战页，请前往 Cloudflare Dashboard：

- **`yaology.com` → Security → Bots / AI Crawl Control**
  - 检查并关闭对搜索/检索类 AI 爬虫的 Block 规则（`Block AI bots` / `Bot Fight Mode`），确保 `GET https://lyra.yaology.com/` 与 `/llms.txt` 均返回 `200 OK`。
