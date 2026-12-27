export const postTypes = ['教程', '知识笔记', '原理解析', '复盘', '踩坑'] as const;
export const snippetTypes = ['常用命令', '代码片段', '操作教程', 'API 参考'] as const;

export function readContentType<T extends string>(
  value: string,
  types: readonly T[],
  slug: string
): T {
  const match = types.find((type) => type === value);
  if (!match) throw new Error(`${slug} 的内容类型无效：${value}，可选值为 ${types.join('、')}`);
  return match;
}

export function originPostSlug(originHref?: string) {
  return originHref?.match(/^\/blog\/([^/?#]+)\/?(?:[?#]|$)/)?.[1];
}

// 速查只维护一次关联。已有的站内来源也计入关联，章节锚点留给详情页跳转。
export function relatedPostSlugs(relatedPosts?: string, originHref?: string) {
  const slugs = (relatedPosts ?? '')
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean);
  const origin = originPostSlug(originHref);
  if (origin) slugs.push(origin);
  return [...new Set(slugs)];
}

export function readPreview(value?: string) {
  return (value ?? '')
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}
