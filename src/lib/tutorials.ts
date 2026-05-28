import { getCollection, render } from "astro:content";

import { listTutorialMetaMap } from "./db";
import { getEntrySlug, mergeTutorialMeta, sortTutorials } from "./tutorial-model";
import type { AppEnv, TutorialSummary } from "./types";

export async function listTutorials(env?: AppEnv, includeDrafts = false): Promise<TutorialSummary[]> {
  const [entries, metaMap] = await Promise.all([
    getCollection("tutorials"),
    env ? listTutorialMetaMap(env) : Promise.resolve(new Map())
  ]);

  const tutorials = entries.map((entry) => {
    const slug = getEntrySlug(entry);
    return mergeTutorialMeta(
      {
        slug,
        title: entry.data.title,
        description: entry.data.description,
        category: entry.data.category,
        tags: entry.data.tags,
        draft: entry.data.draft,
        publishedAt: entry.data.publishedAt,
        updatedAt: entry.data.updatedAt
      },
      metaMap.get(slug)
    );
  });

  return sortTutorials(tutorials).filter((tutorial) => includeDrafts || tutorial.status === "published");
}

export async function getTutorialEntry(slug: string) {
  const entries = await getCollection("tutorials");
  const entry = entries.find((item) => getEntrySlug(item) === slug);

  if (!entry) {
    return null;
  }

  const rendered = await render(entry);
  return {
    entry,
    slug,
    Content: rendered.Content
  };
}
