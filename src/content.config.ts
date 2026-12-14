import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { categoryIds } from './data/categories';

const localized = z.object({ zh: z.string(), en: z.string() });
const strings = z.array(z.string()).nullish().transform((v) => v ?? []);
const localizedList = z.object({ zh: strings, en: strings });

const products = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/products' }),
  schema: z.object({
    model: z.string(),
    category: z.enum(categoryIds),
    featured: z.boolean().nullish().transform((v) => v ?? false),
    order: z.number().nullish().transform((v) => v ?? 100),
    name: localized,
    summary: localized,
    features: localizedList,
    applications: localizedList,
    specs: z
      .array(z.object({ label: localized, value: z.union([z.string(), localized]) }))
      .nullish()
      .transform((v) => v ?? []),
    tags: strings,
    images: strings,
    datasheet: z.string().nullish(),
    body: z
      .object({ zh: z.string().nullish(), en: z.string().nullish() })
      .nullish()
      .transform((v) => v ?? {}),
  }),
});

// 页面文案：每页一个文件，由 Pages CMS 以「单文件」形式编辑
const home = defineCollection({
  loader: glob({ pattern: 'home.yaml', base: './src/content/pages' }),
  schema: z.object({
    why: z.array(z.object({ title: localized, desc: localized })),
  }),
});

const about = defineCollection({
  loader: glob({ pattern: 'about.yaml', base: './src/content/pages' }),
  schema: z.object({
    paragraphs: localizedList,
    stats: z.array(z.object({ value: localized, label: localized })),
  }),
});

const solutions = defineCollection({
  loader: glob({ pattern: 'solutions.yaml', base: './src/content/pages' }),
  schema: z.object({
    items: z.array(
      z.object({
        title: localized,
        desc: localized,
        categories: z.array(z.enum(categoryIds)).nullish().transform((v) => v ?? []),
      }),
    ),
  }),
});

const support = defineCollection({
  loader: glob({ pattern: 'support.yaml', base: './src/content/pages' }),
  schema: z.object({
    services: z.array(z.object({ title: localized, desc: localized })),
    steps: z.array(z.object({ title: localized, desc: localized })),
  }),
});

export const collections = { products, home, about, solutions, support };

