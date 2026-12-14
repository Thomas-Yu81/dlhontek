// 构建期检查 .webp 是否存在：只有存在时才输出 <picture>，
// 避免新上传的图片还没转码就产生 404。
const available = new Set(
  Object.keys(import.meta.glob('/public/images/products/**/*.webp')).map((p) =>
    p.replace(/^\/public/, ''),
  ),
);

export const webpFor = (src: string): string | null => {
  const candidate = src.replace(/\.(jpe?g|png)$/i, '.webp');
  return candidate !== src && available.has(candidate) ? candidate : null;
};
