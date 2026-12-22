// 把 dist 里以 / 开头的站内链接加上子路径前缀，用于部署到 GitHub Pages（https://<user>.github.io/<repo>/）。
// 用法：node scripts/rebase.mjs /dlhontek/
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ATTR = /\b(href|src|srcset|action|poster|data-thumb|data-thumb-webp)=(["'])(.*?)\2/g;

const prefix = (url, base) =>
  url.startsWith('/') && !url.startsWith('//') && !url.startsWith(base) ? base + url.slice(1) : url;

export function rebase(html, base) {
  return html
    .replace(ATTR, (_, name, q, value) => {
      const v =
        name === 'srcset'
          ? value.split(',').map((part) => part.replace(/^(\s*)(\S+)/, (_, sp, u) => sp + prefix(u, base))).join(',')
          : prefix(value, base);
      return `${name}=${q}${v}${q}`;
    })
    .replace(/baseUrl: '\/'/g, `baseUrl: '${base}'`);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = process.argv[2];
  if (!base || !/^\/.+\/$/.test(base)) throw new Error('用法：node scripts/rebase.mjs /子路径/');
  const files = walk('dist');
  for (const f of files) writeFileSync(f, rebase(readFileSync(f, 'utf8'), base));
  console.log(`rebase: ${files.length} 个页面加上前缀 ${base}`);
}
