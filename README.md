# Tool Site

教程工具站项目，第一版包含实用工具、Markdown 教程、直达导航、单管理员后台和 Cloudflare D1 数据库管理。

## 技术栈

- Astro + React + TypeScript
- Tailwind CSS v4
- Cloudflare Workers Static Assets
- Cloudflare D1
- Vitest + Playwright

## 本地开发

```bash
npm install
npm run dev
```

后台登录需要环境变量。复制 `.dev.vars.example` 为 `.dev.vars`，然后生成密码哈希：

```bash
npm run auth:hash -- 你的密码
```

把输出填入 `ADMIN_PASSWORD_HASH`，并设置一个足够长的 `SESSION_SECRET`。
当前脚本输出 `sha256$...` 格式，适合 Cloudflare Worker 的轻量运行环境。

## 数据库

创建 D1 数据库：

```bash
npm run db:create
```

把 Cloudflare 返回的 `database_id` 写入 `wrangler.jsonc`，再执行迁移：

```bash
npm run db:migrate:local
npm run db:migrate:remote
```

## 常用命令

```bash
npm run check
npm run test
npm run build
npm run preview
npm run deploy
```

## Git

远程仓库：

```bash
git remote add origin https://github.com/yizhe821/tool_site.git
```

Cloudflare 可直接连接该 GitHub 仓库，使用 `npm run build` 构建并部署 Workers。
