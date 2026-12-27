'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import {
  applyFilters,
  matchesFilters,
  readFilters,
  type CatalogFilters,
} from '@/lib/catalog-filters';
import { postTypes } from '@/lib/content-catalog';
import type { Post } from '@/lib/post-types';
import { FilterRow, ResultCount } from './catalog-filters';
import { PostList } from './post-list';
import styles from './catalog.module.css';

type ExplorerProps = {
  posts: Post[];
  feature: ReactNode;
  email?: string;
  repository?: string;
};

function counts(values: string[]) {
  const result = new Map<string, number>();
  for (const value of values) result.set(value, (result.get(value) ?? 0) + 1);
  return result;
}

export function FilteredPosts(props: ExplorerProps) {
  const params = useSearchParams();
  return <PostExplorer {...props} filters={readFilters(params)} />;
}

export function PostExplorer({
  posts,
  email,
  repository,
  feature,
  filters = {},
}: ExplorerProps & {
  filters?: CatalogFilters;
}) {
  const categories = counts(posts.map((post) => post.category));
  const types = postTypes.filter((type) => posts.some((post) => post.type === type));
  const { category, type, tag } = filters;
  const filtered = Boolean(category || type || tag);
  // 全部笔记的第一篇已在顶部展示，筛选时让它和其他文章一起参与匹配。
  const visible = filtered ? posts.filter((post) => matchesFilters(post, filters)) : posts.slice(1);
  const tags = counts(
    posts
      .filter((post) => matchesFilters(post, { category, type }))
      .flatMap((post) => [...new Set(post.tags)])
  );
  const common = [...tags].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const matchingCategories = counts(
    posts.filter((post) => matchesFilters(post, { type, tag })).map((post) => post.category)
  );
  const collections = [...matchingCategories].filter(([, count]) => count > 1).slice(0, 3);

  return (
    <section className={styles.notes} id="notes" aria-label="笔记">
      {!filtered && feature ? feature : <h1 className="sr-only">笔记</h1>}
      <div className={styles.columns}>
        <div>
          <div className={styles.filterBar}>
            <FilterRow
              label="技术领域"
              options={[...categories.keys()]}
              selected={category}
              onSelect={(category) => applyFilters({ ...filters, category })}
            >
              <ResultCount
                count={`共 ${filtered ? visible.length : posts.length} 篇`}
                onReset={filtered ? () => applyFilters({}) : undefined}
              />
            </FilterRow>
            <FilterRow
              label="内容类型"
              options={types}
              selected={type}
              onSelect={(type) => applyFilters({ ...filters, type })}
            />
          </div>
          {tag && (
            <button
              className={styles.reset}
              onClick={() => applyFilters({ ...filters, tag: undefined })}
              aria-label={'清除主题 ' + tag}
            >
              {tag}
              <X size={14} />
            </button>
          )}
          {visible.length ? (
            <PostList key={[category, type, tag].join('/')} posts={visible} />
          ) : (
            <p className={styles.empty}>
              {filtered ? '没有匹配的笔记，请更换或清空筛选条件。' : '暂无其他笔记'}
            </p>
          )}
        </div>
        <aside className={styles.sidebar}>
          {collections.length > 0 && (
            <section>
              <h2 className={styles.kicker}>近期合集</h2>
              <ul>
                {collections.map(([name, count]) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-pressed={category === name}
                      onClick={() => applyFilters({ ...filters, category: name })}
                    >
                      {name}
                      <span className={styles.count}>{count} 篇</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {common.length > 0 && (
            <section>
              <h2 className={styles.kicker}>常用主题</h2>
              <div className={styles.topics}>
                {common.map(([topic]) => (
                  <button
                    className="tag-item"
                    type="button"
                    key={topic}
                    aria-pressed={tag === topic}
                    onClick={() =>
                      applyFilters({
                        ...filters,
                        tag: tag === topic ? undefined : topic,
                      })
                    }
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </section>
          )}
          <section className={styles.archive}>
            <h2>更新与归档</h2>
            <p>
              通过 <a href="/feed.xml">RSS</a> 订阅笔记，或查看
              <Link href="/timeline">更新记录</Link>。
            </p>
            <div>
              {repository && (
                <a href={repository} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
              {email && <a href={'mailto:' + email}>{email}</a>}
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
