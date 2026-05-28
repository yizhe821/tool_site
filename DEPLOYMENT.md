# Cloudflare 部署说明

## 方案选择

当前 Astro Cloudflare 适配器推荐部署到 Cloudflare Workers，并使用 Workers Static Assets 托管前端资源。它仍然满足“Cloudflare 免费一体化”的目标：前端、API 和 D1 数据库都在 Cloudflare。

## Cloudflare 配置

1. 创建 D1 数据库。

```bash
npm run db:create
```

2. 把返回的 `database_id` 写入 `wrangler.jsonc`。

3. 应用远程迁移。

```bash
npm run db:migrate:remote
```

4. 在 Cloudflare 控制台配置变量。

```text
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=<npm run auth:hash -- your-password 的输出>
SESSION_SECRET=<长随机字符串>
```

`ADMIN_PASSWORD_HASH` 应使用当前脚本生成的 `sha256$...` 格式。旧的高迭代 PBKDF2 在 Worker 免费运行时上可能触发 500。

5. 连接 GitHub 仓库 `yizhe821/tool_site`。

构建命令：

```bash
npm run build
```

部署命令：

```bash
npm run deploy
```

该命令会先执行生产构建，再调用 Wrangler 发布 Worker。

## 本地预览

```bash
npm run db:migrate:local
npm run preview
```

`wrangler dev` 会读取 `.dev.vars`，用于本地管理员登录。

## 国内访问说明

免费 Cloudflare 海外网络无法保证中国大陆稳定高速访问。若未来需要稳定大陆访问，通常需要自定义域名、ICP备案，以及 Cloudflare China Network Enterprise 或国内云部署方案。
