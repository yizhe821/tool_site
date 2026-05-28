CREATE TABLE IF NOT EXISTS tutorial_meta (
  slug TEXT PRIMARY KEY,
  category TEXT NOT NULL DEFAULT '教程',
  tags TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  sort_order INTEGER NOT NULL DEFAULT 1000,
  summary_override TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS nav_links (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '常用',
  description TEXT,
  icon TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('hidden', 'published')),
  sort_order INTEGER NOT NULL DEFAULT 1000,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_tutorial_meta_status_sort ON tutorial_meta (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_nav_links_status_sort ON nav_links (status, sort_order);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at);

INSERT OR IGNORE INTO nav_links (id, title, url, category, description, icon, status, sort_order)
VALUES
  ('cloudflare-docs', 'Cloudflare Docs', 'https://developers.cloudflare.com/', '部署', 'Cloudflare Workers、D1 和边缘部署文档', 'cloud', 'published', 10),
  ('astro-docs', 'Astro Docs', 'https://docs.astro.build/', '开发', 'Astro 框架官方文档', 'sparkles', 'published', 20),
  ('github-repo', 'GitHub Repo', 'https://github.com/yizhe821/tool_site', '项目', '教程工具站源码仓库', 'github', 'published', 30);
