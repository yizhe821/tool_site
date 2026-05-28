import { defineCollection } from "astro:content";
import { z } from "astro/zod";

const tutorials = defineCollection({
  type: "content",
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
