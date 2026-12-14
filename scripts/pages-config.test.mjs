// 校验 Pages CMS 配置（.pages.yml）与代码保持一致，避免后台和网站对不上。
// 运行：npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

const ROOT = new URL('..', import.meta.url);
const config = parse(readFileSync(new URL('.pages.yml', ROOT), 'utf8'));
const categoriesSrc = readFileSync(new URL('src/data/categories.ts', ROOT), 'utf8');
const categoryIds = [...categoriesSrc.match(/categoryIds = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const entry = (name) => config.content.find((c) => c.name === name);

test('产品分类选项与 categories.ts 一致', () => {
  const field = entry('products').fields.find((f) => f.name === 'category');
  assert.deepEqual(field.options.values.map((v) => v.name), categoryIds);
});

test('每个页面文案文件都有对应的后台入口', () => {
  const pages = readdirSync(new URL('src/content/pages', ROOT)).filter((f) => f.endsWith('.yaml'));
  const paths = config.content.filter((c) => c.type === 'file').map((c) => c.path);
  for (const f of pages) assert.ok(paths.includes(`src/content/pages/${f}`), `.pages.yml 缺少 ${f}`);
});

test('解决方案的分类选项与 categories.ts 一致', () => {
  const field = entry('solutions').fields[0].fields.find((f) => f.name === 'categories');
  assert.deepEqual(field.options.values.map((v) => v.name), categoryIds);
});

test('产品文件名不与分类名冲突', () => {
  const slugs = readdirSync(new URL('src/content/products', ROOT)).map((f) => f.replace(/\.ya?ml$/, ''));
  assert.deepEqual(slugs.filter((s) => categoryIds.includes(s)), []);
});

test('Word 导入脚本的分类列表与 categories.ts 一致', () => {
  const src = readFileSync(new URL('scripts/import-docx.mjs', ROOT), 'utf8');
  const list = [...src.match(/const CATEGORIES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(list, categoryIds);
});
