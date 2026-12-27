export type CatalogFilters = {
  category?: string;
  type?: string;
  tag?: string;
};

export function readFilters(params: Pick<URLSearchParams, 'get'>): CatalogFilters {
  const category = params.get('category') || undefined;
  const type = params.get('type') || undefined;
  const tag = params.get('tag') || undefined;
  // 兼容以前把复盘、踩坑放进分类的笔记链接。
  if (category === '复盘' || category === '踩坑') return { type: type ?? category, tag };
  return { category, type, tag };
}

export function matchesFilters(
  item: { category: string; type: string; tags: string[] },
  { category, type, tag }: CatalogFilters
) {
  return (
    (!category || item.category === category) &&
    (!type || item.type === type) &&
    (!tag || item.tags.includes(tag))
  );
}

export function applyFilters(filters: CatalogFilters) {
  const url = new URL(window.location.href);
  for (const key of ['category', 'type', 'tag'] as const) {
    const value = filters[key];
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  // 切换速查筛选后，旧的条目锚点可能已不在结果中。
  if (url.hash.startsWith('#snippet-')) url.hash = '';
  if (url.href !== window.location.href) window.history.pushState(null, '', url);
  window.scrollTo({ top: 0, behavior: 'instant' });
}
