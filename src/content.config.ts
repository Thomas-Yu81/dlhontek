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
    // 企业文化：理念 / 精神 / 目标，每组一个标题加若干条
    culture: z
      .array(z.object({ title: localized, items: localizedList }))
      .nullish()
      .transform((v) => v ?? []),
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
    commitments: z
      .array(z.object({ value: localized, label: localized }))
      .nullish()
      .transform((v) => v ?? []),
    // 售后服务流程图：客户 → 若干分支，分支下是步骤，或再分子分支
    flow: z
      .object({
        root: localized,
        branches: z.array(
          z.object({
            title: localized,
            steps: z.array(localized).nullish().transform((v) => v ?? []),
            children: z
              .array(z.object({ title: localized, steps: z.array(localized) }))
              .nullish()
              .transform((v) => v ?? []),
          }),
        ),
      })
      .nullish(),
    // 安装操作指南与产品说明书，file 为 public/ 下的路径（/files/support/...）
    guides: z
      .array(z.object({ title: localized, file: z.string().startsWith('/files/') }))
      .nullish()
      .transform((v) => v ?? []),
    manuals: z
      .array(
        z.object({
          title: localized,
          category: z.enum(categoryIds),
          file: z.string().startsWith('/files/'),
          products: strings,
        }),
      )
      .nullish()
      .transform((v) => v ?? []),
  }),
});

export const collections = { products, home, about, solutions, support };

