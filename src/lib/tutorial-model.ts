import type { PublishStatus, TutorialMeta, TutorialSummary } from "./types";

interface SourceTutorial {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  draft: boolean;
  publishedAt: Date;
  updatedAt?: Date;
}

export function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getEntrySlug(entry: { id?: string; slug?: string }) {
  const raw = entry.slug ?? entry.id ?? "";
  return raw.replace(/\.(md|mdx)$/i, "").replace(/\/index$/i, "");
}

export function mergeTutorialMeta(
  source: SourceTutorial,
  meta?: TutorialMeta | null
): TutorialSummary {
  const status: PublishStatus = meta?.status ?? (source.draft ? "draft" : "published");

  return {
    slug: source.slug,
    title: source.title,
    description: meta?.summaryOverride || source.description,
    category: meta?.category || source.category,
    tags: meta?.tags?.length ? meta.tags : source.tags,
    status,
    sortOrder: meta?.sortOrder ?? 1000,
    publishedAt: source.publishedAt.toISOString(),
    updatedAt: (meta?.updatedAt ? new Date(meta.updatedAt) : source.updatedAt)?.toISOString() ?? null
  };
}

export function sortTutorials(tutorials: TutorialSummary[]) {
  return [...tutorials].sort((left, right) => {
    if (left.sortOrder !== right.sortOrder) {
      return left.sortOrder - right.sortOrder;
    }

    return right.publishedAt.localeCompare(left.publishedAt);
  });
}
