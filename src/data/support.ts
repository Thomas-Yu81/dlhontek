import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { getEntry } from 'astro:content';
import { getProducts } from './products';

export interface SupportDoc {
  title: { zh: string; en: string };
  file: string;
  size: string;
}

// 文件缺失或产品 slug 写错时直接让构建失败，避免上线后出现死链
function withSize<T extends { file: string }>(doc: T): T & { size: string } {
  const path = join(process.cwd(), 'public', doc.file);
  if (!existsSync(path)) throw new Error(`服务支持资料不存在：public${doc.file}`);
  const bytes = statSync(path).size;
  const size = bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return { ...doc, size };
}

async function load() {
  const entry = await getEntry('support', 'support');
  if (!entry) throw new Error('缺少 src/content/pages/support.yaml');
  const ids = new Set((await getProducts()).map((p) => p.id));
  const unknown = entry.data.manuals.flatMap((m) => m.products.filter((id) => !ids.has(id)));
  if (unknown.length) throw new Error(`support.yaml 的 manuals 引用了不存在的产品：${unknown.join(', ')}`);
  return { guides: entry.data.guides.map(withSize), manuals: entry.data.manuals.map(withSize) };
}

let docs: ReturnType<typeof load> | undefined;
export const getSupportDocs = () => (docs ??= load());

export const manualsFor = async (productId: string) =>
  (await getSupportDocs()).manuals.filter((m) => m.products.includes(productId));
