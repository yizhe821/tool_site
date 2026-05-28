import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const tutorials = defineCollection({
  // Astro 6 content collections require an explicit loader; this keeps local Markdown tutorials in the content layer.
  loader: glob({ pattern: "**/*.md", base: "./src/content/tutorials" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string().default("教程"),
    tags: z.array(z.string()).default([]),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    draft: z.boolean().default(false)
  })
});

export const collections = {
  tutorials
};
