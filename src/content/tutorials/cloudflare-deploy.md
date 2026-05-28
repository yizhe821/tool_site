---
title: Cloudflare 免费部署流程
description: 使用 Workers Static Assets 与 D1 发布前后端一体项目。
category: 部署
tags:
  - Workers
  - D1
  - GitHub
publishedAt: 2026-05-28
---

项目使用 Cloudflare Workers 托管前端静态资源和后端 API。D1 绑定名为 `DB`，迁移文件放在 `migrations` 目录。

部署前先创建 D1 数据库，更新 `wrangler.jsonc` 中的 `database_id`，再配置 `ADMIN_USERNAME`、`ADMIN_PASSWORD_HASH` 和 `SESSION_SECRET`。推送 GitHub 后，可以在 Cloudflare 中连接仓库并使用 `npm run build` 作为构建命令。

如果需要本地验证 D1，可以运行本地迁移命令，并使用 `.dev.vars` 提供管理员环境变量。
