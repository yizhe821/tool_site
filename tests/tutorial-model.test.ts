import { describe, expect, it } from "vitest";

import { mergeTutorialMeta, normalizeTags, sortTutorials } from "../src/lib/tutorial-model";

describe("tutorial model", () => {
  it("normalizes tags", () => {
    expect(normalizeTags([" Astro ", 1, "D1", ""])).toEqual(["Astro", "D1"]);
    expect(normalizeTags("Astro")).toEqual([]);
  });

  it("merges markdown data with database metadata", () => {
    const summary = mergeTutorialMeta(
      {
        slug: "cloudflare-deploy",
        title: "Cloudflare",
        description: "Markdown description",
        category: "部署",
        tags: ["Workers"],
        draft: false,
        publishedAt: new Date("2026-05-28T00:00:00.000Z")
      },
      {
        slug: "cloudflare-deploy",
        category: "上线",
        tags: ["D1"],
        status: "draft",
        sortOrder: 10,
        summaryOverride: "Metadata description",
        updatedAt: "2026-05-28T01:00:00.000Z"
      }
    );

    expect(summary).toMatchObject({
      category: "上线",
      description: "Metadata description",
      status: "draft",
      tags: ["D1"],
      sortOrder: 10
    });
  });

  it("sorts tutorials by explicit order first", () => {
    const sorted = sortTutorials([
      {
        slug: "b",
        title: "B",
        description: "",
        category: "",
        tags: [],
        status: "published",
        sortOrder: 20,
        publishedAt: "2026-05-28T00:00:00.000Z",
        updatedAt: null
      },
      {
        slug: "a",
        title: "A",
        description: "",
        category: "",
        tags: [],
        status: "published",
        sortOrder: 10,
        publishedAt: "2026-05-27T00:00:00.000Z",
        updatedAt: null
      }
    ]);

    expect(sorted.map((item) => item.slug)).toEqual(["a", "b"]);
  });
});
