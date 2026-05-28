import type { AppEnv, NavLink, NavStatus, PublishStatus, TutorialMeta } from "./types";

interface TutorialMetaRow {
  slug: string;
  category: string;
  tags: string;
  status: PublishStatus;
  sort_order: number;
  summary_override: string | null;
  updated_at: string;
}

interface NavLinkRow {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string | null;
  icon: string | null;
  status: NavStatus;
  sort_order: number;
  updated_at: string;
}

export const defaultNavLinks: NavLink[] = [
  {
    id: "cloudflare-docs",
    title: "Cloudflare Docs",
    url: "https://developers.cloudflare.com/",
    category: "部署",
    description: "Cloudflare Workers、D1 和边缘部署文档",
    icon: "cloud",
    status: "published",
    sortOrder: 10,
    updatedAt: new Date("2026-05-28T00:00:00.000Z").toISOString()
  },
  {
    id: "astro-docs",
    title: "Astro Docs",
    url: "https://docs.astro.build/",
    category: "开发",
    description: "Astro 框架官方文档",
    icon: "sparkles",
    status: "published",
    sortOrder: 20,
    updatedAt: new Date("2026-05-28T00:00:00.000Z").toISOString()
  },
  {
    id: "github-repo",
    title: "GitHub Repo",
    url: "https://github.com/yizhe821/tool_site",
    category: "项目",
    description: "教程工具站源码仓库",
    icon: "github",
    status: "published",
    sortOrder: 30,
    updatedAt: new Date("2026-05-28T00:00:00.000Z").toISOString()
  }
];

function db(env: AppEnv) {
  return env.DB ?? null;
}

function isMissingTableError(error: unknown) {
  return error instanceof Error && /no such table/i.test(error.message);
}

function parseTags(value: string | null | undefined): string[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function mapTutorialMeta(row: TutorialMetaRow): TutorialMeta {
  return {
    slug: row.slug,
    category: row.category,
    tags: parseTags(row.tags),
    status: row.status,
    sortOrder: row.sort_order,
    summaryOverride: row.summary_override,
    updatedAt: row.updated_at
  };
}

function mapNavLink(row: NavLinkRow): NavLink {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    category: row.category,
    description: row.description,
    icon: row.icon,
    status: row.status,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at
  };
}

export async function listTutorialMetaMap(env: AppEnv): Promise<Map<string, TutorialMeta>> {
  const database = db(env);
  if (!database) {
    return new Map();
  }

  let result: D1Result<TutorialMetaRow>;
  try {
    result = await database
      .prepare(
        `SELECT slug, category, tags, status, sort_order, summary_override, updated_at
         FROM tutorial_meta`
      )
      .all<TutorialMetaRow>();
  } catch (error) {
    if (isMissingTableError(error)) {
      return new Map();
    }
    throw error;
  }

  return new Map((result.results ?? []).map((row) => [row.slug, mapTutorialMeta(row)]));
}

export async function getTutorialMeta(env: AppEnv, slug: string): Promise<TutorialMeta | null> {
  const database = db(env);
  if (!database) {
    return null;
  }

  const row = await database
    .prepare(
      `SELECT slug, category, tags, status, sort_order, summary_override, updated_at
       FROM tutorial_meta
       WHERE slug = ?`
    )
    .bind(slug)
    .first<TutorialMetaRow>();

  return row ? mapTutorialMeta(row) : null;
}

export async function upsertTutorialMeta(
  env: AppEnv,
  meta: Omit<TutorialMeta, "updatedAt">
): Promise<TutorialMeta> {
  const database = db(env);
  if (!database) {
    throw new Error("D1 database binding DB is not configured.");
  }

  const updatedAt = new Date().toISOString();
  await database
    .prepare(
      `INSERT INTO tutorial_meta (slug, category, tags, status, sort_order, summary_override, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(slug) DO UPDATE SET
         category = excluded.category,
         tags = excluded.tags,
         status = excluded.status,
         sort_order = excluded.sort_order,
         summary_override = excluded.summary_override,
         updated_at = excluded.updated_at`
    )
    .bind(
      meta.slug,
      meta.category,
      JSON.stringify(meta.tags),
      meta.status,
      meta.sortOrder,
      meta.summaryOverride,
      updatedAt
    )
    .run();

  return {
    ...meta,
    updatedAt
  };
}

export async function listNavLinks(env: AppEnv, includeHidden = false): Promise<NavLink[]> {
  const database = db(env);
  if (!database) {
    return defaultNavLinks.filter((link) => includeHidden || link.status === "published");
  }

  let result: D1Result<NavLinkRow>;
  try {
    result = await database
      .prepare(
        `SELECT id, title, url, category, description, icon, status, sort_order, updated_at
         FROM nav_links
         ${includeHidden ? "" : "WHERE status = 'published'"}
         ORDER BY sort_order ASC, title ASC`
      )
      .all<NavLinkRow>();
  } catch (error) {
    if (isMissingTableError(error)) {
      return defaultNavLinks.filter((link) => includeHidden || link.status === "published");
    }
    throw error;
  }

  return (result.results ?? []).map(mapNavLink);
}

export async function getNavLink(env: AppEnv, id: string): Promise<NavLink | null> {
  const database = db(env);
  if (!database) {
    return defaultNavLinks.find((link) => link.id === id) ?? null;
  }

  const row = await database
    .prepare(
      `SELECT id, title, url, category, description, icon, status, sort_order, updated_at
       FROM nav_links
       WHERE id = ?`
    )
    .bind(id)
    .first<NavLinkRow>();

  return row ? mapNavLink(row) : null;
}

export async function createNavLink(env: AppEnv, input: Omit<NavLink, "updatedAt">): Promise<NavLink> {
  const database = db(env);
  if (!database) {
    throw new Error("D1 database binding DB is not configured.");
  }

  const updatedAt = new Date().toISOString();
  await database
    .prepare(
      `INSERT INTO nav_links (id, title, url, category, description, icon, status, sort_order, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      input.id,
      input.title,
      input.url,
      input.category,
      input.description,
      input.icon,
      input.status,
      input.sortOrder,
      updatedAt
    )
    .run();

  return {
    ...input,
    updatedAt
  };
}

export async function updateNavLink(
  env: AppEnv,
  id: string,
  input: Omit<NavLink, "id" | "updatedAt">
): Promise<NavLink | null> {
  const database = db(env);
  if (!database) {
    throw new Error("D1 database binding DB is not configured.");
  }

  const existing = await getNavLink(env, id);
  if (!existing) {
    return null;
  }

  const updatedAt = new Date().toISOString();
  await database
    .prepare(
      `UPDATE nav_links
       SET title = ?, url = ?, category = ?, description = ?, icon = ?, status = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      input.title,
      input.url,
      input.category,
      input.description,
      input.icon,
      input.status,
      input.sortOrder,
      updatedAt,
      id
    )
    .run();

  return {
    id,
    ...input,
    updatedAt
  };
}

export async function deleteNavLink(env: AppEnv, id: string): Promise<boolean> {
  const database = db(env);
  if (!database) {
    throw new Error("D1 database binding DB is not configured.");
  }

  const existing = await getNavLink(env, id);
  if (!existing) {
    return false;
  }

  await database.prepare(`DELETE FROM nav_links WHERE id = ?`).bind(id).run();
  return true;
}

export async function logAudit(
  env: AppEnv,
  actor: string,
  action: string,
  targetType: string,
  targetId: string | null,
  detail?: unknown
) {
  const database = db(env);
  if (!database) {
    return;
  }

  await database
    .prepare(
      `INSERT INTO audit_logs (id, actor, action, target_type, target_id, detail)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(crypto.randomUUID(), actor, action, targetType, targetId, detail ? JSON.stringify(detail) : null)
    .run();
}
