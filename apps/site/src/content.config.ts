import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  // Synced from the mezgeb repo by scripts/sync-mezgeb.mjs. Never edited here.
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),

  // Written here. One Markdown file per post in src/content/blog/.
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      author: z.string().default('Mezgeb maintainers'),
      tags: z.array(z.string()).default([]),
      /** Drafts show in `pnpm dev` only. */
      draft: z.boolean().default(false),
    }),
  }),
};
