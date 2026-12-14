import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, categoryIds, getCategory, type CategoryId } from './categories';
import { localePath, type Lang } from '../i18n';

export type Product = CollectionEntry<'products'>;

// 产品网址 /products/<id>/ 与分类页 /products/<category>/ 同级，文件名不能和分类名相同
const assertNoSlugClash = (list: Product[]) => {
  const clash = list.filter((p) => (categoryIds as readonly string[]).includes(p.id));
  if (clash.length > 0) {
    throw new Error(
      `产品文件名不能与分类名相同（会和分类页网址冲突）：${clash.map((p) => `${p.id}.yaml`).join(', ')}`,
    );
  }
  return list;
};

export const getProducts = async (): Promise<Product[]> =>
  assertNoSlugClash(await getCollection('products')).sort(
    (a, b) =>
      categoryIds.indexOf(a.data.category) - categoryIds.indexOf(b.data.category) ||
      a.data.order - b.data.order ||
      a.data.model.localeCompare(b.data.model),
  );

export const productsIn = (all: Product[], category: CategoryId) =>
  all.filter((p) => p.data.category === category);

// 没有产品的分类不在导航、首页、筛选中出现，也不生成分类页；补上产品后自动出现
export const activeCategories = (all: Product[]) =>
  categories.filter((c) => all.some((p) => p.data.category === c.id));

// 产品 URL 只带 slug：产品换分类时地址不变，不会产生死链
export const productUrl = (lang: Lang, p: Product) => localePath(lang, `/products/${p.id}/`);

export const productImage = (p: Product) =>
  p.data.images[0] ?? getCategory(p.data.category).placeholder;
