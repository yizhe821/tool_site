import { describe, expect, it } from "vitest";

import {
  createNavLink,
  deleteNavLink,
  getNavLink,
  getTutorialMeta,
  listNavLinks,
  listTutorialMetaMap,
  updateNavLink,
  upsertTutorialMeta
} from "../src/lib/db";
import type { AppEnv, NavLink } from "../src/lib/types";

type FakeRow = Record<string, unknown> & { sort_order: number; status?: unknown };

class FakeStatement {
  private values: unknown[] = [];

  constructor(
    private readonly sql: string,
    private readonly store: FakeD1
  ) {}

  bind(...values: unknown[]) {
    this.values = values;
    return this;
  }

  async all<T>() {
    const normalized = this.sql.toLowerCase();
    if (normalized.includes("from tutorial_meta")) {
      return { results: [...this.store.tutorialMeta.values()] as T[] };
    }

    if (normalized.includes("from nav_links")) {
      const rows = [...this.store.navLinks.values()];
      const filtered = normalized.includes("where status = 'published'")
        ? rows.filter((row) => row.status === "published")
        : rows;
      return {
        results: filtered.sort((left, right) => left.sort_order - right.sort_order) as T[]
      };
    }

    return { results: [] as T[] };
  }

  async first<T>() {
    const normalized = this.sql.toLowerCase();
    if (normalized.includes("from tutorial_meta")) {
      return (this.store.tutorialMeta.get(String(this.values[0])) ?? null) as T | null;
    }

    if (normalized.includes("from nav_links")) {
      return (this.store.navLinks.get(String(this.values[0])) ?? null) as T | null;
    }

    return null;
  }

  async run() {
    const normalized = this.sql.toLowerCase();
    if (normalized.startsWith("insert into tutorial_meta")) {
      const [slug, category, tags, status, sortOrder, summaryOverride, updatedAt] = this.values;
      this.store.tutorialMeta.set(String(slug), {
        slug: String(slug),
        category: String(category),
        tags: String(tags),
        status,
        sort_order: Number(sortOrder),
        summary_override: summaryOverride,
        updated_at: String(updatedAt)
      });
    }

    if (normalized.startsWith("insert into nav_links")) {
      const [id, title, url, category, description, icon, status, sortOrder, updatedAt] = this.values;
      this.store.navLinks.set(String(id), {
        id: String(id),
        title: String(title),
        url: String(url),
        category: String(category),
        description,
        icon,
        status,
        sort_order: Number(sortOrder),
        updated_at: String(updatedAt)
      });
    }

    if (normalized.startsWith("update nav_links")) {
      const [title, url, category, description, icon, status, sortOrder, updatedAt, id] = this.values;
      this.store.navLinks.set(String(id), {
        id: String(id),
        title: String(title),
        url: String(url),
        category: String(category),
        description,
        icon,
        status,
        sort_order: Number(sortOrder),
        updated_at: String(updatedAt)
      });
    }

    if (normalized.startsWith("delete from nav_links")) {
      this.store.navLinks.delete(String(this.values[0]));
    }

    return { success: true };
  }
}

class FakeD1 {
  tutorialMeta = new Map<string, FakeRow>();
  navLinks = new Map<string, FakeRow>();

  prepare(sql: string) {
    return new FakeStatement(sql, this);
  }
}

function env() {
  return { DB: new FakeD1() as unknown as D1Database } satisfies AppEnv;
}

describe("D1 repositories", () => {
  it("upserts and reads tutorial metadata", async () => {
    const appEnv = env();

    await upsertTutorialMeta(appEnv, {
      slug: "getting-started",
      category: "项目",
      tags: ["Astro"],
      status: "published",
      sortOrder: 1,
      summaryOverride: "摘要"
    });

    await expect(getTutorialMeta(appEnv, "getting-started")).resolves.toMatchObject({
      slug: "getting-started",
      category: "项目",
      tags: ["Astro"]
    });
    await expect(listTutorialMetaMap(appEnv)).resolves.toHaveProperty("size", 1);
  });

  it("creates, updates and deletes navigation links", async () => {
    const appEnv = env();
    const link: Omit<NavLink, "updatedAt"> = {
      id: "docs",
      title: "Docs",
      url: "https://example.com",
      category: "开发",
      description: null,
      icon: null,
      status: "published",
      sortOrder: 1
    };

    await createNavLink(appEnv, link);
    await expect(listNavLinks(appEnv)).resolves.toHaveLength(1);
    await expect(updateNavLink(appEnv, "docs", { ...link, title: "Docs Updated" })).resolves.toMatchObject({
      title: "Docs Updated"
    });
    await expect(getNavLink(appEnv, "docs")).resolves.toMatchObject({ title: "Docs Updated" });
    await expect(deleteNavLink(appEnv, "docs")).resolves.toBe(true);
    await expect(listNavLinks(appEnv)).resolves.toHaveLength(0);
  });
});
