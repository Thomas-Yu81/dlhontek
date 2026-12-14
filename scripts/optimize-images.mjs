#!/usr/bin/env node
// 把产品图转成同尺寸 WebP，原图保留作为兜底。
// npm run build 会先自动执行（CI 部署时 CMS 上传的新图也会转码），也可单独 npm run images。
// 组件只在 .webp 存在时才输出 <picture>，没转码的图退回原图，不会产生死链。
// 用 sharp（npm 依赖，Mac/Linux/CI 都无需另装 ImageMagick）。
import { readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BASE = path.join(ROOT, 'public/images/products');
const QUALITY = 82;
const SKIP_EXT = new Set(['.webp', '.gif', '.svg', '.ico']);
const CONVERT_EXT = new Set(['.jpg', '.jpeg', '.png']);

const walk = async (dir) => {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
};

if (!existsSync(BASE)) {
  console.log('没有 public/images/products，跳过');
  process.exit(0);
}

let converted = 0;
let skipped = 0;
let saved = 0;

for (const file of await walk(BASE)) {
  const ext = path.extname(file).toLowerCase();
  if (SKIP_EXT.has(ext) || !CONVERT_EXT.has(ext)) continue;

  const target = file.replace(/\.(jpe?g|png)$/i, '.webp');
  const src = await stat(file);

  if (existsSync(target)) {
    const prev = await stat(target);
    if (prev.mtimeMs >= src.mtimeMs) {
      skipped++;
      continue;
    }
  }

  await sharp(file).webp({ quality: QUALITY, effort: 6 }).toFile(target);
  const out = await stat(target);
  saved += src.size - out.size;
  converted++;
}

const mb = (saved / 1024 / 1024).toFixed(2);
console.log(`WebP：转换 ${converted} 张，跳过 ${skipped} 张（已是最新），共省 ${mb} MB`);
