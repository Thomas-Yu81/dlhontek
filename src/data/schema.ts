import { site } from './site';
import type { Lang } from '../i18n';

const BASE = site.url;

/**
 * JSON.stringify 后转义 < > &，避免正文里出现 </script> 提前闭合标签。
 */
export const safeJson = (data: unknown): string =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

export const organizationSchema = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${BASE}/#organization`,
  name: site.company[lang],
  alternateName: site.brand,
  url: `${BASE}/`,
  logo: `${BASE}/images/logo.png`,
  telephone: site.phone,
  faxNumber: site.fax,
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.postal.street[lang],
    addressLocality: site.postal.locality[lang],
    postalCode: site.postal.postalCode,
    addressCountry: site.postal.country,
  },
});

export const breadcrumbSchema = (items: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: item.url,
  })),
});

interface ProductSchemaInput {
  name: string;
  model: string;
  description: string;
  url: string;
  image: string;
  category: string;
  specs: { label: string; value: string }[];
}

export const productSchema = (p: ProductSchemaInput) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: p.name,
  sku: p.model,
  mpn: p.model,
  description: p.description,
  image: p.image.startsWith('http') ? p.image : `${BASE}${p.image}`,
  url: p.url,
  category: p.category,
  brand: { '@type': 'Brand', name: site.brand },
  manufacturer: { '@id': `${BASE}/#organization` },
  additionalProperty: p.specs.map((s) => ({
    '@type': 'PropertyValue',
    name: s.label,
    value: s.value,
  })),
});
