# Tool Site AI Development Guide

## Project Status

项目初始版本已完成并已部署到 Cloudflare Workers。

- 线上地址：https://tool-site.xyz2966678301.workers.dev/
- 后台地址：https://tool-site.xyz2966678301.workers.dev/admin
- GitHub 仓库：https://github.com/yizhe821/tool_site
- 当前部署方式：Cloudflare Workers Static Assets + Cloudflare D1
- 当前数据库：`tool_site`
- D1 binding：`DB`
- D1 database id：`25c6b0a7-5346-42a6-9a13-e5823d87384f`
- 管理员用户名：`admin`

初始版本包含：首页工作台、工具页、教程页、教程详情页、导航页、后台管理页、后台 API、D1 数据表、测试、CI 和部署文档。

当前 Web UI 统一采用 Fluent 2 风格。项目暂不引入 `@fluentui/react-components`，原因是大部分页面是 Astro SSR/静态页面，只有工具和后台是 React island；用全局 Fluent 2 tokens 与语义 CSS 类能保持统一视觉、减少运行时和 bundle 复杂度。

## Important Configuration

- `ADMIN_USERNAME` 是普通环境变量，目前在 `wrangler.jsonc` 中配置为 `admin`。
- `ADMIN_PASSWORD_HASH` 是 Cloudflare Secret，不允许提交到 Git。
- `SESSION_SECRET` 是 Cloudflare Secret，不允许提交到 Git。
- 本地开发使用 `.dev.vars` 保存上述敏感值；该文件必须保持在 `.gitignore` 中。
- `ADMIN_PASSWORD_HASH` 必须使用 `npm run auth:hash -- <password>` 生成的 `sha256$...` 格式。
- 不要再使用高迭代 PBKDF2 hash。Cloudflare Workers 当前会拒绝超过 `100000` 的 PBKDF2 iteration，旧的 `pbkdf2$210000$...` 会导致登录接口异常。
- `wrangler.jsonc` 是 Cloudflare 绑定和部署配置的主配置文件。
- `migrations/0001_initial.sql` 是当前 D1 初始 schema。
- `package.json` 中 `deploy` 会先执行 `astro build`，再执行 `wrangler deploy`。
- `overrides.vite = 7.3.3` 是有意保留的兼容锁定，用于避免 Astro 6 + Cloudflare runner 与 Vite 8 混装导致的问题。

## Directory Map

- `.github/workflows/ci.yml`
  GitHub Actions 检查流程，运行 install、check、test、build。

- `migrations/`
  D1 数据库迁移目录。新增或调整数据库表结构时，必须新增 migration，不要直接修改线上数据库后忘记记录。

- `scripts/hash-password.mjs`
  生成管理员密码 hash。输出格式为 `sha256$...`，用于 Cloudflare Worker 兼容运行。

- `src/components/`
  可复用 UI 和 React island 组件。
  `BaseLayout.astro` 负责全站 HTML 框架和导航。
  `SectionHeader.astro` 负责页面标题区。

- `src/components/tools/`
  工具页 React island 组件。
  每个工具必须独立成文件，例如 JSON、时间戳、URL 工具不能继续堆在同一个组件文件中。

- `src/components/admin/`
  后台管理 React island 组件。
  `AdminApp.tsx` 只负责后台状态编排和 API 调用。
  登录表单、教程编辑器、导航编辑器必须保持独立组件文件。

- `src/content/`
  Markdown 教程正文。教程正文先进仓库，后台只管理元数据。

- `src/content.config.ts`
  Astro content collection schema。Astro 6 必须使用 `astro/loaders` 的 `glob()` loader 载入本地 Markdown 教程，不能回退到旧的 `type: "content"` 写法。

- `src/lib/`
  共享业务逻辑。
  `admin.ts` 负责后台鉴权辅助和输入规范化。
  `auth.ts` 负责密码 hash、登录 session、cookie。
  `db.ts` 负责 D1 读写和默认数据。
  `http.ts` 负责 JSON 响应和请求解析。
  `tutorial-model.ts` 负责教程元数据合并、排序、tag 规范化。
  `tutorials.ts` 负责读取 Markdown 教程并合并 D1 元数据。
  `types.ts` 负责项目共享类型。

- `src/pages/`
  Astro 页面和 API 路由。
  页面文件只负责路由页面渲染，不承载复杂业务逻辑。
  API 文件只负责 HTTP 边界、鉴权和调用 `src/lib`，不堆积数据库或认证细节。

- `src/pages/api/`
  后端 API。
  公开接口包括 `/api/health`、`/api/tutorials`、`/api/nav`。
  后台接口位于 `/api/admin/**`，必须通过 `requireAdmin` 保护，登录/登出除外。

- `src/styles/global.css`
  全局样式、基础排版和文章样式。

- `tests/`
  单元测试和 E2E 测试。
  `tests/e2e/` 使用 Playwright。
  业务逻辑测试优先放在对应 lib 的单元测试中。

## Development Rules

- 以后新增或修改项目规则时，默认同步更新本文件。
- 文件和目录必须细分。每个文件只对应一个页面、一个组件、一个 API 边界或一类紧密相关的业务逻辑。
- 禁止把多个互不相干的功能、页面或工具堆积在同一个文件中。
- 模块拆分必须保持高内聚、低耦合。页面层调用组件和 `src/lib`，不要把数据库、认证、格式化、页面交互混写在一起。
- 新增方法、复杂分支和重要代码块必须写注释，说明意图、输入输出、边界条件和副作用。注释要解释“为什么”和“注意什么”，不要写无意义的逐行复述。
- 新增后台 API 默认需要鉴权，除非它明确是公开接口。
- 所有后台写操作应记录 audit log，保持后续权限审计可扩展。
- Markdown 教程正文继续放在 `src/content/tutorials/`，教程发布状态、排序、分类和摘要覆盖放在 D1 元数据中。
- 公共页面在 D1 表未迁移时可以优雅降级；后台写操作必须要求真实 D1 表存在。
- 所有敏感值只放 `.dev.vars` 或 Cloudflare Secret，不能写入 README、AGENTS、源码、测试快照或 Git 历史。
- UI 修改必须遵循 Fluent 2 风格：使用 `src/styles/global.css` 中的 Fluent tokens 和 `.fluent-*` 语义类，保持中性背景、品牌蓝、细边框、轻阴影、紧凑控件和清晰层级。
- 暂不安装 Fluent UI React 组件库。只有当后续出现大量复杂 React 控件、主题切换、无障碍组件复用需求时，才重新评估引入 `@fluentui/react-components`。
- UI 修改仍需保持工作台式工具站定位，信息清晰、控件密度适中、避免营销落地页风格。
- 新工具优先做成独立组件；如果交互复杂，应拆出独立 helper 或 lib，避免把全部逻辑塞进页面。
- 新数据库结构必须通过 migration 管理，并补充测试或最小验收步骤。

## Commands

- 安装依赖：`npm install`
- 本地开发：`npm run dev`
- 类型和框架检查：`npm run check`
- 单元测试：`npm run test`
- E2E 测试：`npm run test:e2e`
- 生产构建：`npm run build`
- Cloudflare dry-run：`npm run deploy:dry-run`
- 部署：`npm run deploy`
- 本地 D1 迁移：`npm run db:migrate:local`
- 远程 D1 迁移：`npm run db:migrate:remote`
- 生成密码 hash：`npm run auth:hash -- <password>`

## Verification Policy

- 普通代码改动至少运行 `npm run check` 和 `npm run test`。
- 修改页面、交互工具、后台 UI 或路由时，运行 `npm run build`。
- 修改关键页面或登录流程时，运行 `npm run test:e2e`。
- 修改部署配置时，运行 `npm run deploy:dry-run`。
- 修改 D1 schema 时，先本地迁移验证，再远程迁移。

## Deployment Notes

- 当前部署目标是 Cloudflare Workers，不是传统 Cloudflare Pages。
- 前端静态资源由 Workers Static Assets 承载。
- 后端 API 与页面 SSR 由 Astro Cloudflare adapter 输出的 Worker 承载。
- D1 数据库通过 `DB` binding 访问。
- 线上健康检查地址：`/api/health`。
- 部署后至少检查：
  - 首页返回 200。
  - `/api/health` 返回 `db: true` 和 `auth: true`。
  - `/api/nav` 能读到 D1 初始导航数据。
  - 未登录访问 `/api/admin/me` 返回 401。
  - 后台登录使用原始密码成功，不是使用 hash 登录。

## Known Constraints

- 中国大陆访问使用 Cloudflare 免费 Workers 地址，不能保证稳定高速。
- 若未来需要稳定大陆访问，需要自定义域名、ICP备案以及国内云或 Cloudflare China Network Enterprise。
- GitHub 网络偶尔不稳定；若本地提交已完成但 push 失败，保留提交并稍后重试 `git push`。
- `dist/`、`.astro/`、`.wrangler/`、`node_modules/`、`test-results/`、`playwright-report/` 都是生成物，不提交。
- 当前后台权限是单管理员模型；多用户、角色和细粒度权限是后续扩展，不要在无明确需求时提前引入复杂权限系统。
