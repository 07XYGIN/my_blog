'use client';

import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { isValidElement, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  applyFilters,
  matchesFilters,
  readFilters,
  type CatalogFilters,
} from '@/lib/catalog-filters';
import { snippetTypes } from '@/lib/content-catalog';
import type { CodeSnippet } from '@/lib/snippets';
import { groupSnippets } from '@/lib/snippet-groups';
import { FilterRow, ResultCount } from './catalog-filters';
import catalog from './catalog.module.css';
import styles from './snippet-explorer.module.css';

type Snippet = Pick<
  CodeSnippet,
  'slug' | 'title' | 'description' | 'language' | 'tags' | 'type'
> & {
  category: string;
  searchText: string;
  preview: ReactNode;
};

function codeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(codeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return codeText(node.props.children);
  return '';
}

export function CodePreview({ children, language }: { children: ReactNode; language?: string }) {
  const code = codeText(children).replace(/\n$/, '');
  const [feedback, setFeedback] = useState('');
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(code);
      setFeedback('已复制');
    } catch {
      setFeedback('请手动复制');
    }
    timer.current = window.setTimeout(() => setFeedback(''), 1600);
  }

  return (
    <div className={styles.command}>
      {language && <span className={styles.language}>{language}</span>}
      <pre tabIndex={0}>
        <code>{children}</code>
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={feedback || '复制代码'}
        title={feedback || '复制代码'}
      >
        {feedback === '已复制' ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">{feedback}</span>
      </button>
    </div>
  );
}

export function FilteredSnippets({ snippets }: { snippets: Snippet[] }) {
  const params = useSearchParams();
  return <SnippetExplorer snippets={snippets} filters={readFilters(params)} />;
}

export function SnippetExplorer({
  snippets,
  filters = {},
}: {
  snippets: Snippet[];
  filters?: CatalogFilters;
}) {
  const [query, setQuery] = useState('');
  const { category: topic, type } = filters;
  const types = snippetTypes.filter((option) => snippets.some((item) => item.type === option));
  const terms = query.trim().toLowerCase().split(/\s+/);
  // 左侧领域数量跟随关键词和内容类型变化，方便切换到其他有结果的领域。
  const matched = snippets.filter(
    (item) =>
      matchesFilters(item, { type }) &&
      terms.every((term) => item.searchText.toLowerCase().includes(term))
  );
  const groups = groupSnippets(matched);
  const visible = groups
    .filter(({ category }) => !topic || category === topic)
    .flatMap(({ items }) => items);

  function reset() {
    setQuery('');
    applyFilters({});
  }

  return (
    <>
      <header className={styles.header}>
        <h1>速查</h1>
        <label>
          <Search size={16} aria-hidden />
          <input
            type="search"
            aria-label="过滤速查"
            placeholder="搜索代码、命令或标签"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </header>
      <div className={styles.layout}>
        <aside role="group" aria-label="技术领域">
          <span className={styles.label}>技术领域</span>
          <button type="button" aria-pressed={!topic} onClick={() => applyFilters({ type })}>
            全部速查<span>{matched.length}</span>
          </button>
          {groupSnippets(snippets).map(({ category }) => (
            <button
              type="button"
              key={category}
              aria-pressed={category === topic}
              onClick={() => applyFilters({ type, category })}
            >
              {category}
              <span>{groups.find((group) => group.category === category)?.items.length ?? 0}</span>
            </button>
          ))}
        </aside>
        <section aria-label="速查结果">
          <div className={catalog.filterBar}>
            <FilterRow
              label="内容类型"
              options={types}
              selected={type}
              onSelect={(type) => applyFilters({ category: topic, type })}
            >
              <ResultCount
                count={`共 ${visible.length} 条`}
                onReset={topic || type || query ? reset : undefined}
              />
            </FilterRow>
          </div>
          {visible.map((item) => (
            <article key={item.slug} id={'snippet-' + item.slug}>
              <header>
                <h2>
                  <Link href={'/snippets/' + item.slug}>
                    {item.title} <ArrowRight size={16} />
                  </Link>
                </h2>
                <span>
                  {item.category} · {item.type}
                </span>
              </header>
              <p>{item.description}</p>
              {item.preview}
            </article>
          ))}
          {!visible.length && (
            <p role="status">
              没有匹配的速查。
              <button type="button" onClick={reset}>
                查看全部速查
              </button>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
